import test from 'node:test';
import assert from 'node:assert/strict';
import { createHoldTimer, readHand } from '../gestures.js';

// 手腕为原点。用同一组关节投影到不同画幅，验证判定不依赖镜头朝向。
function project(pose, width, height, mirror = 1, scale = 90) {
  const joints = [[0,0],[-0.35,-0.35],[-0.5,-0.6],[-0.34,-0.78],[-0.1,-0.8]];
  const raised = { oneFinger:1, peace:2, palm:4 }[pose] || 0;
  for (const [i,x] of [-0.3,0,0.28,0.54].entries()) {
    const y = i === 3 ? -0.8 : -1;
    joints.push([x,y],[x,y-0.35],[x,y+(i<raised?-0.6:-0.1)],[x,y+(i<raised?-0.8:0.18)]);
  }
  if (pose === 'thumbsUp') joints[4] = [-0.62,-1.55];
  if (pose === 'heart') {
    joints[4] = [-0.22,-1.36];
    joints[7] = [-0.34,-1.44];
    joints[8] = [-0.48,-1.37];
  }
  if (pose === 'palm') joints[4] = [-1,-0.8];
  return joints.map(([x,y]) => ({ x:0.5 + mirror*x*scale/width, y:0.7 + y*scale/height, z:0 }));
}

test('portrait and landscape, near and far, left and right hands', () => {
  const signs = ['heart','peace','oneFinger','thumbsUp'];
  for (const shape of [...signs, 'fist','palm']) {
    for (const [w,h] of [[480,640],[640,480],[360,640]]) {
      for (const side of [1,-1]) for (const scale of [42,135]) {
        const hand=readHand(project(shape,w,h,side,scale),w,h);
        assert.deepEqual(signs.filter(sign=>hand[sign]),signs.filter(sign=>shape===sign),shape);
        if (shape==='heart') assert.ok(hand.pinch > 0.58);
        if (shape==='palm') assert.equal(hand.openness,1);
      }
    }
  }
});

test('a brief drop preserves progress but cannot activate a gesture', () => {
  const timer=createHoldTimer();
  let value=0;
  for (let t=0;t<=600;t+=100) value=timer.sample('age21',true,t,value);
  assert.ok(Math.abs(value-0.6)<1e-6);
  assert.equal(timer.sample('age21',false,700,value),value);
  assert.equal(timer.sample('age21',true,1300,value),0);
  assert.equal(timer.sample('bouquet',true,1400,value),0);
});

test('hold duration uses elapsed time at different inference rates', () => {
  for (const hz of [6,10,16,24,30]) {
    const timer=createHoldTimer();
    let value=0;
    for(let frame=0;frame<=hz;frame++)value=timer.sample('posed',true,frame*1000/hz,value);
    assert.ok(Math.abs(value-1)<1e-6);
  }
});
