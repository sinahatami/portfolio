import { makeRouteHandler } from "@keystatic/next/route-handler";
import { cmsEnv } from "@/config/env";
import config from "../../../../../keystatic.config";

const closed = () => new Response("Not found", { status: 404 });

/** The editor's API: reads and saves content, and signs in through GitHub. */
export const { GET, POST } = cmsEnv.enabled()
  ? makeRouteHandler({ config })
  : { GET: closed, POST: closed };
