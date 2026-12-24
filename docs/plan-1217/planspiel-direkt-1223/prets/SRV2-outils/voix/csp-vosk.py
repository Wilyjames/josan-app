# vosk-browser 0.0.8 sans « new Function » : trois fonctions du collage, réécrites en fonctions ordinaires. Rien d'autre ne change.
import re,base64,sys
t=open('npm/a/package/dist/vosk.js',encoding='latin1').read()
x=re.search(r"[A-Za-z0-9+/=]{100000,}",t)[0]; d=base64.b64decode(x+'===').decode('latin1')
def teil(name,ende):
    i=d.index('function '+name+'('); return i,d.index(ende,i)
def ers(name,ende,neu):
    global d
    i,j=teil(name,ende); d=d[:i]+neu+d[j:]
if len(sys.argv)>1: i,j=teil('__emval_get_method_caller','function __emval_incref'); print(d[i:j][:2500]); sys.exit()
ers('createNamedFunction','var emval_free_list',"function createNamedFunction(name,body){name=makeLegalFunctionName(name);var f=function(){\"use strict\";return body.apply(this,arguments)};Object.defineProperty(f,\"name\",{value:name});return f}")
i,j=teil('craftInvokerFunction','function heap32VectorToArray'); k=d.index('var returns=argTypes[0].name!=="void";',i)
d=d[:k]+'''var returns=argTypes[0].name!=="void";var ab=isClassMethodFunc?1:2;return function(){if(arguments.length!==argCount-2)throwBindingError("function "+humanName+" called with "+arguments.length+" arguments, expected "+(argCount-2)+" args!");var ds=needsDestructorStack?[]:null,w=[];if(isClassMethodFunc)w.push(argTypes[1].toWireType(ds,this));for(var i=2;i<argCount;++i)w.push(argTypes[i].toWireType(ds,arguments[i-2]));var rv=cppInvokerFunc.apply(null,[cppTargetFunc].concat(w));if(needsDestructorStack)runDestructors(ds);else for(var i=ab;i<argCount;++i)if(argTypes[i].destructorFunction!==null)argTypes[i].destructorFunction(w[i-ab]);if(returns)return argTypes[0].fromWireType(rv)}}'''+d[j:]
i,j=teil('__emval_get_method_caller','function __emval_incref')
a=d.index('var functionName=',i) if 'var functionName=' in d[i:j] else None
b=d[i:j]
print('METHODE' , a is not None)
if a is not None:
    d=d[:a]+'''var argN=argCount-1;var invokerFunction=function(handle,name,destructors,args){var off=0,v=[];for(var i=0;i<argN;++i){v.push(types[i+1].readValueFromPointer(args+off));off+=types[i+1].argPackAdvance}var rv=handle[name].apply(handle,v);for(var i=0;i<argN;++i)if(types[i+1].deleteObject)types[i+1].deleteObject(v[i]);if(!retType.isVoid)return retType.toWireType(destructors,rv)};return __emval_addMethodCaller(invokerFunction)}'''+d[j:]
print('reste', len(re.findall(r'new Function|new_\(Function',d)))
open('site/vosk-csp.js','w',encoding='latin1').write(t.replace(x,base64.b64encode(d.encode('latin1')).decode()))
