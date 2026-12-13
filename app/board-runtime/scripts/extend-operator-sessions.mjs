import { createRuntime } from '../server.mjs';

if(process.env.BOARD_ALLOW_OPERATOR_SESSION_MIGRATION!=='true')throw Error('BOARD_ALLOW_OPERATOR_SESSION_MIGRATION=true is required.');
const runtime=createRuntime({quiet:true});
try{
  await runtime.ready;
  const result=runtime.db.prepare("UPDATE sessions SET expires_at='9999-12-31T23:59:59.999Z' WHERE revoked_at IS NULL AND user_id IN (SELECT id FROM users WHERE role='operator' AND status='active')").run();
  console.log(JSON.stringify({extended_sessions:result.changes}));
}finally{runtime.close()}
