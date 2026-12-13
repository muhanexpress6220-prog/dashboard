import { createRuntime } from '../server.mjs';

const name=(process.env.BOARD_PROFESSOR_NAME||'').trim();
const department=(process.env.BOARD_PROFESSOR_DEPARTMENT||'').trim();
const origin=(process.env.BOARD_PUBLIC_ORIGIN||'').replace(/\/$/,'');
if(process.env.BOARD_ALLOW_PROFESSOR_PROVISION!=='true')throw Error('BOARD_ALLOW_PROFESSOR_PROVISION=true is required.');
if(!name||!department||!origin)throw Error('BOARD_PROFESSOR_NAME, BOARD_PROFESSOR_DEPARTMENT, and BOARD_PUBLIC_ORIGIN are required.');

const runtime=createRuntime({quiet:true});
try{
  await runtime.ready;
  const invite=runtime.provisionInvitation({display_name:name,department,role:'professor',days:7});
  console.log(JSON.stringify({invite_url:`${origin}/invite/${invite.token}`,expires_at:invite.expires_at},null,2));
}finally{runtime.close()}
