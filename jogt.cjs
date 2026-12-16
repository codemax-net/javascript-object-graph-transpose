/**
* 	Javascript object graph transpose
*
*	version	: 1.0 beta release 
*	author	: dr. G.Metaxas
* 	Copyright 2020 Ambianti B.V.
* 	
*	Permission is hereby granted, free of charge, to any person obtaining a copy of this software and 
*	associated documentation files (the "Software"), to deal in the Software without restriction, 
*	including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, 
*	and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, 
*	subject to the following conditions:
*	
*	The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
*	
*	THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, 
*	INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. 
*	IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, 
*	WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE 
*	SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*	
*/
'use strict';

const setOwn=(target,key,value)=>{
	if(key==='__proto__'){
		Object.defineProperty(target,key,{
			value,
			enumerable:true,
			configurable:true,
			writable:true,
		});
	}else{
		target[key]=value;
	}
};

function object2transpose(object){
	const transpose=Object.create(null),visitedObjects=new WeakMap();
	let counter=0;
	(function convert(object){
		var ix=visitedObjects.get(object);	
		if(ix!==undefined){
			return ix;
		};
		visitedObjects.set(object,ix=counter++);
		Object.entries(object).forEach(([k,kv])=>{
			var mtable=transpose[k]||={};
			if(kv && (typeof kv === 'object')){
				var vix=convert(kv);
				(mtable[ix]||={})[vix]=Array.isArray(kv)?[]:{};	
			}else{
				mtable[ix]=kv;
			};
		});
		return ix; 
	})({_:object});
	return transpose;
};

function transpose2object(transpose,noarrays){
	var objectPool=Object.create(null);
	if(!noarrays){
		/*the reconstruction requires two passes, inorder to initialize correctly the objects to the correct from:  {} or [] */
		objectPool[0]={};
		for(const [m,mv] of Object.entries(transpose))if(mv){//m is a property name of multiple objects
			for(const [n,nv] of Object.entries(mv)){
				if(nv && (typeof nv ==="object")){//v[k1],v[k2] are the constructors of the object's references to other objects
					for(const [k,kv] of Object.entries(nv)){
						objectPool[k]||=Array.isArray(kv)?[]:{};
						//console.assert(Array.isArray(objectPool[k])===Array.isArray(kv));
					}
				};
			};			
		};	
	};	
	for(const [m,mv] of Object.entries(transpose))if(mv){//m is a property name of multiple objects
		for(const [n,nv] of Object.entries(mv)){
			const o=objectPool[n]||={};//when noarrays is true, objectPool[n] will be initialized as {}
			if(nv && (typeof nv ==="object")){
				for(const [k,kv] of Object.entries(nv)){					setOwn(o,m,objectPool[k]||=(noarrays?{}:Array.isArray(kv)?[]:{}));
				};
			}else{
				setOwn(o,m,nv);
			}
		}
	};
	//console.log(objectPool);
	return objectPool[0]._;
};

module.exports = { object2transpose, transpose2object };
