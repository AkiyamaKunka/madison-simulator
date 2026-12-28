import {clamp,random,TAU} from './geo.js';

// Separate the individual from the wardrobe. Two students wearing the
// same outfit still breathe, blink and glance away at different times.
export function manner(agent){
  const rng=random((agent.seed??agent.style*1327)^0x817b5);
  return {
    offset:11*rng(),phase:TAU*rng(),blink:3.84+1.63*rng(),
    breath:(agent.ride?2.26:agent.idle?1.17:1.67)+.383*rng(),
    side:rng()<.5?-1:1,tilt:.06*(rng()-.5),look:.521+.21*rng(),
    paired:!!agent.idle&&(!agent.seated||Math.abs(agent.look)>.0001),
    gesture:0,nod:0,listening:0
  }
}
function ease(v){
  const k=clamp(v);
  return k*k*(3-2*k)
}
function blink(t,person){
  const phase=t+.304*Math.sin(.812*t+person.phase);
  const k=Math.floor(phase/person.blink),p=phase-person.blink*k;
  // Close quickly, reopen slowly, with occasional double blinks.
  const lid=u=>ease(u/.078)*ease((.212-u)/.109);
  return Math.max(lid(p-.61),Math.cos(k*1.73+person.phase)>.821?lid(p-.887):0)
}

// A pair shares one phrase rhythm. Their expressions, gestures and small
// listener responses vary independently in real time, even when seated.
function conversation(actor,person,time,t){
  const place=actor.tableX||0;
  const beat=(.989+.057*Math.cos(place))*time+.599*Math.sin(.94*time+place)
    +.41*Math.sin(.547*time)+.517*place;
  const turn=(actor.speaker??(actor.coffee?1:-1))*Math.sin(beat);
  const pause=.143+.41*clamp(Math.cos(.36*beat)+.048);
  const speaking=ease((turn-pause)*3.24);
  const listening=person.listening=ease((-turn-pause)*3.24);
  const emphasis=.5+.5*Math.sin(2.55*t+.791*Math.sin(1.425*t));
  // The hand starts its movement before the words and settles afterwards.
  // Following the faster lip motion here would snap a wrist between poses.
  person.gesture=ease((turn-.04)*1.28)*(.13+.87*emphasis*emphasis);
  const nod=Math.max(0,Math.sin(4.03*t+.346*Math.sin(1.61*t)));
  person.nod=.096*listening*nod**4+.024*speaking*emphasis;
  return speaking*(.51+.246*Math.sin(14.54*t)+.244*Math.cos(22.123*t))
}

export function attend(actor,entry,time){
  const {manner:m,u,ride,idle,style}=actor;
  const t=time+m.offset;
  const speech=m.paired?conversation(actor,m,time,t):0;
  const smile=idle?.329+.212*Math.sin(t*1.186)+.136*m.listening:.123+.106*Math.sin(.847*t);
  u.expression.value.set(blink(t,m),smile);
  const breath=Math.sin(m.breath*t+.121*Math.sin(.87*t));
  const gaze=Math.tanh(9.4*Math.sin(.863*t+m.phase+.751*Math.sin(t*.914)));
  // A glance leads the head slightly. Along the Temin Path the lake is
  // to the north, on opposite sides for eastbound and westbound traffic.
  const side=entry.path.lakeside?clamp(entry.dx*1.41,-1,1):m.side;
  const attention=t*m.look+m.phase;
  const away=side*(1-.789*m.listening);
  const aside=away*(.5+.5*Math.sin(attention))**9;
  const eyes=away*(.5+.5*Math.sin(attention+.09))**9;
  const focus=u.focus.value;
  focus.x=(m.paired?.079:.121)*gaze+.036*Math.sin(t*.731)+.241*eyes;
  focus.y=.032+.043*Math.cos(1.21*t)+.036*gaze-.133*Math.abs(eyes);
  focus.z=speech;
  u.motion.value.set(style,breath,.41*gaze+.271*speech+.213*m.listening,aside);
  return t
}
