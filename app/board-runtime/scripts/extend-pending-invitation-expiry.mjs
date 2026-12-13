import { createRuntime } from '../server.mjs';

if(process.env.BOARD_ALLOW_INVITATION_EXPIRY_MIGRATION!=='true')throw Error('BOARD_ALLOW_INVITATION_EXPIRY_MIGRATION=true is required.');

const runtime=createRuntime({quiet:true});
try{
  await runtime.ready;
  const result=runtime.db.prepare("UPDATE invitations SET expires_at='9999-12-31T23:59:59.999Z' WHERE accepted_at IS NULL AND revoked_at IS NULL").run();
  console.log(JSON.stringify({extended_invitations:result.changes}));
}finally{runtime.close()}
