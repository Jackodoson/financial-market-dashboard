import { constants } from "node:crypto";
import https from "node:https";

const REQUEST_HEADERS = {
  "accept-language": "zh-CN,zh;q=0.9,en;q=0.8",
  "cache-control": "no-cache",
  pragma: "no-cache",
  "user-agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36",
};

export async function fetchText(url: string): Promise<string> {
  const response = await fetch(url, {
    cache: "no-store",
    headers: REQUEST_HEADERS,
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`请求失败 ${response.status}: ${url}`);
  }

  return response.text();
}

export async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    cache: "no-store",
    headers: REQUEST_HEADERS,
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`请求失败 ${response.status}: ${url}`);
  }

  return (await response.json()) as T;
}

export async function fetchLegacyTlsText(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const agent = new https.Agent({
      secureOptions: constants.SSL_OP_LEGACY_SERVER_CONNECT,
    });

    https
      .get(
        url,
        {
          agent,
          headers: REQUEST_HEADERS,
        },
        (response) => {
          if ((response.statusCode ?? 500) >= 400) {
            reject(new Error(`请求失败 ${response.statusCode}: ${url}`));
            return;
          }

          response.setEncoding("utf8");
          let content = "";
          response.on("data", (chunk) => {
            content += chunk;
          });
          response.on("end", () => resolve(content));
        },
      )
      .on("error", reject);
  });
}

export function toAbsoluteUrl(url: string, baseUrl: string): string {
  try {
    return new URL(url, baseUrl).toString();
  } catch {
    return url;
  }
}
