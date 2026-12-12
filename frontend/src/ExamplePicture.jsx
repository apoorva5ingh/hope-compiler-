// © 2026 Apoorva Deep Singh. All rights reserved. HOPE is original work created by Apoorva Deep Singh.
import {ArrowDown} from 'lucide-react';
const val=v=>v===undefined?'Not available':JSON.stringify(v);
function PictureValue({value}){
 if(Array.isArray(value)&&value.length&&value.every(Array.isArray)&&value.every(row=>row.length<=12)&&value.length<=12)return <div className="picture-matrix" role="img" aria-label={'Matrix '+val(value)}>{value.map((row,i)=><div className="picture-row" key={i}><span className="picture-index">{i}</span>{row.map((x,j)=><span className="picture-cell" key={j}>{val(x)}</span>)}</div>)}</div>;
 if(Array.isArray(value)||typeof value==='string'&&value.length<=30){const cells=Array.isArray(value)?value:[...value];return <div className="picture-array" role="img" aria-label={val(value)}>{cells.slice(0,24).map((x,i)=><span className="picture-slot" key={i}><small>{i}</small><span className="picture-cell">{val(x)}</span></span>)}{cells.length>24&&<span>+{cells.length-24} more</span>}{!cells.length&&<span className="picture-cell">empty</span>}</div>;}
 return <div className="picture-scalar">{val(value)}</div>;
}
export default function ExamplePicture({problem,index=0}){
 const ex=problem.examples[index];if(!ex)return null;
 const two=problem.titleSlug==='two-sum'&&Array.isArray(ex.args[0])&&Array.isArray(ex.expected)&&ex.expected.length===2;
 return <figure className="example-picture"><figcaption>Visual example {index+1}</figcaption><div className="picture-label">INPUT</div>{ex.args.map((v,i)=><div className="picture-param" key={i}><code>{problem.guide.inputs[i]?.name||'Argument '+(i+1)}</code><PictureValue value={v}/></div>)}<div className="picture-flow"><ArrowDown size={20}/><span>Apply the problem's rules</span></div>{two&&<div className="picture-insight">Positions {ex.expected[0]} and {ex.expected[1]} contain {ex.args[0][ex.expected[0]]} and {ex.args[0][ex.expected[1]]}. Their sum is {ex.args[1]}.</div>}<div className="picture-label">EXPECTED OUTPUT</div><div className="picture-answer"><PictureValue value={ex.expected}/></div><small>Illustrates this example's data, not the complete algorithm.</small></figure>;
}
