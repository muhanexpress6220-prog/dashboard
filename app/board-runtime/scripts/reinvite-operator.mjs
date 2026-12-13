import { createRuntime } from '../server.mjs';

const name=(process.env.BOARD_OPERATOR_NAME||'').trim();
const department=(process.env.BOARD_OPERATOR_DEPARTMENT||'').trim();
const origin=(process.env.BOARD_PUBLIC_ORIGIN||'').replace(/\/$/,'');
if(process.env.BOARD_ALLOW_OPERATOR_REINVITE!=='true')throw Error('BOARD_ALLOW_OPERATOR_REINVITE=true is required.');
if(!origin)throw Error('BOARD_PUBLIC_ORIGIN is required.');

const runtime=createRuntime({quiet:true});
try{
  await runtime.ready;
  const invite=runtime.reinviteExistingUser({display_name:name,department,role:'operator'});
  console.log(JSON.stringify({invite_url:`${origin}/invite/${invite.token}`,expires_at:invite.expires_at},null,2));
}finally{runtime.close()}
