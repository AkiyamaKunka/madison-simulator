// Software WebGL already runs behind the event loop. Queueing a second
// complete city while the previous frame is still on the way can block a
// click, timer or network update for several seconds. Track only the last
// submitted live frame. No wait for the GPU, pixel readback or change of
// rendering resolution is required.
export class FrameGate{
  constructor(gl){
    this.gl=gl;
    this.enabled=typeof gl.fenceSync==='function'&&typeof gl.clientWaitSync==='function';
    this.pending=null;this.skipped=0;
  }
  clear(){
    const marker=this.pending;
    this.pending=null;
    if(marker)this.gl.deleteSync(marker)
  }
  submit(){
    if(!this.enabled)return;
    // An explicit jump can replace a frame in flight.
    this.clear();
    const gl=this.gl,marker=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
    if(marker){
      this.pending=marker;
      this.posted=performance.now();
      this.next=this.posted;
      // rAF normally flushes implicitly. A loading overlay can otherwise
      // postpone the first present on some software backends.
      gl.flush()
    }
  }
  ready(now){
    if(!this.pending)return true;
    if(now<this.next){this.skipped++;return false}
    const gl=this.gl,result=gl.clientWaitSync(this.pending,0,0);
    if(result===gl.TIMEOUT_EXPIRED&&now-this.posted<15000){
      // Don't pressure the driver with repeated status queries while
      // compiling shaders. Movement and the HUD still tick at display rate.
      this.next=now+(now-this.posted>250?25:8);
      this.skipped++;
      return false
    }
    this.clear();
    // If fences are unreliable keep the original present path.
    if(result===gl.WAIT_FAILED&&!gl.isContextLost())this.enabled=false;
    return true
  }
}
