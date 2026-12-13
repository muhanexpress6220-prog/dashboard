if(process.env.BOARD_ALLOW_LOCAL_BOOTSTRAP!=='true') throw new Error('Blocked: set BOARD_ALLOW_LOCAL_BOOTSTRAP=true for the local test database only.');
const { createRuntime }=await import('../server.mjs');
const runtime=createRuntime({port:0,quiet:true});
await runtime.ready;
const result=runtime.bootstrapTestOperator();
console.log('Test operator invitation (one-time, local only):');
console.log(`http://127.0.0.1:4184/invite/${result.token}`);
runtime.close();
