import { createRuntime } from '../server.mjs';

if(process.env.BOARD_ALLOW_REUSABLE_INVITATION_MIGRATION!=='true')throw Error('BOARD_ALLOW_REUSABLE_INVITATION_MIGRATION=true is required.');

const runtime=createRuntime({quiet:true});
try{
  await runtime.ready;
  const result=runtime.db.prepare(`UPDATE invitations SET user_id=(SELECT u.id FROM users u WHERE u.display_name=invitations.display_name AND u.department=invitations.department AND u.role=invitations.role AND u.status='active') WHERE accepted_at IS NOT NULL AND user_id IS NULL AND 1=(SELECT COUNT(*) FROM users u WHERE u.display_name=invitations.display_name AND u.department=invitations.department AND u.role=invitations.role AND u.status='active')`).run();
  console.log(JSON.stringify({linked_invitations:result.changes}));
}finally{runtime.close()}
