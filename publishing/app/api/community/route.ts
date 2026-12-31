import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../../chatgpt-auth";
import { handle } from "./service";
export const dynamic = "force-dynamic";
async function run(request: Request) {
  const user = await getChatGPTUser();
  return handle(request, user?.userId || "", env.DB!, env.BUCKET!);
}
export const GET = run;
export const POST = run;
