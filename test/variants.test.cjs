const {test}=require("node:test"),assert=require("node:assert/strict");
const V=require("../assets/variants");
const id=name=>"tabler:outline:"+name;
function sample() {
  return {version:1,sections:[{id:"s",name:"丸",families:[{ids:["circle","circle-plus","circle-dashed","circle-dashed-plus"].map(id)}]}],
    matrix:{rows:[{id:"plus",label:"＋〈内側〉"}],rowByIcon:{[id("circle-plus")]:"plus"}}};
}
test("appearance split, movement, merge and restoration keep every icon once",()=>{
  const original=sample();
  let layout=V.addAppearance(original,id("circle"),"dashed","破線");
  layout=V.moveToAppearance(layout,id("circle"),[id("circle-dashed"),id("circle-dashed-plus")],"dashed");
  assert.ok(V.validate(layout));
  assert.equal(layout.sections[0].families[0].appearances[1].ids.length,2);
  const restored=JSON.parse(JSON.stringify(layout));
  assert.ok(V.validate(restored));
  layout=V.mergeAppearance(restored,id("circle"),"dashed","default");
  assert.equal(layout.sections[0].families[0].appearances.length,1);
  assert.equal(layout.sections[0].families[0].appearances[0].ids.length,4);
  assert.equal(original.sections[0].families[0].appearances,undefined);
});
test("other bindings keep their location until explicit promotion",()=>{
  let layout=V.bindModifier(sample(),id("circle-dashed-plus"),"plus");
  assert.ok(layout.matrix.heldInOther.includes(id("circle-dashed-plus")));
  assert.equal(V.modifier(layout,id("circle-dashed-plus")),"plus");
  layout=V.promoteModifier(layout,"plus");
  assert.equal(layout.matrix.heldInOther.length,0);
  assert.ok(layout.matrix.visibleModifiers.includes("plus"));
});
test("number suffixes for shape versions are not treated as numbers or cancel marks",()=>{
  assert.equal(V.symbol(id("armchair-2")),undefined);
  assert.equal(V.symbol(id("armchair-3")),undefined);
  assert.deepEqual(V.symbol(id("circle-number-2")),{kind:"number",value:"2"});
  assert.deepEqual(V.symbol(id("letter-x")),{kind:"letter",value:"X"});
  assert.equal(V.symbol(id("circle-x")),undefined);
  assert.equal(V.suggestDirection(id("arrow-down-left")),"down-left");
});
test("radial rings preserve direction, avoid overlap and expand outwards",()=>{
  const input=[{id:"center",direction:"center"},{id:"up",direction:"up"},{id:"right",direction:"right"},
    ...Array.from({length:36},(_,index)=>({id:"item-"+index}))];
  const points=V.radialPositions(input);
  assert.equal(points[0].x,0);assert.equal(points[0].y,0);
  assert.ok(points[1].y<0);assert.ok(Math.abs(points[1].x)<0.001);
  assert.ok(points[2].x>0);assert.ok(Math.abs(points[2].y)<0.001);
  for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++)assert.ok(Math.hypot(points[i].x-points[j].x,points[i].y-points[j].y)>=39.99);
  assert.ok(points.some(point=>Math.hypot(point.x,point.y)>128));
});
test("invalid appearance partitions and direction assignments are rejected",()=>{
  const layout=sample();
  layout.sections[0].families[0].appearances=[{id:"a",name:"A",ids:[id("circle")]}];
  assert.throws(()=>V.validate(layout),/系統に含まれない/);
  delete layout.sections[0].families[0].appearances;
  layout.iconDetails={[id("circle")]:{direction:"sideways"}};
  assert.throws(()=>V.validate(layout),/方向/);
});
test("directions resolve automatically with diagonal and explicit override handling",()=>{
 assert.equal(V.direction({},'tabler:outline:arrow-top-left'),'up-left');
 assert.equal(V.direction({},'tabler:outline:arrow-left-right'),'');
 assert.equal(V.direction({matrix:{rowByIcon:{shape:'down-right'}}},'shape'),'down-right');
 assert.equal(V.direction({iconDetails:{shape:{direction:'left'}}},'shape'),'left');
 assert.equal(V.direction({iconDetails:{'arrow-up':{direction:''}}},'arrow-up'),'');
});

test("undirected rings allocate more choices to the outer circumference",()=>{
 const items=Array.from({length:11},(_,index)=>({id:String(index),off:index===10}));
 const points=V.radialPositions(items);
 assert.equal(points.filter(point=>Math.hypot(point.x,point.y)<100).length,4);
 assert.equal(points.filter(point=>Math.hypot(point.x,point.y)>100).length,7);
 const off=points.find(point=>point.off);
 assert.ok(off.x>0 && Math.abs(off.y)<0.001);
});

test("side column labels override the icon name while manual direction still wins",()=>{
 const id="tabler:outline:layout-align-bottom";
 const layout={matrix:{rowByIcon:{[id]:"custom-side"},rows:[{id:"custom-side",label:"top-side"}]}};
 assert.equal(V.direction(layout,id),"up");
 assert.equal(V.direction({...layout,iconDetails:{[id]:{direction:"left"}}},id),"left");
});
