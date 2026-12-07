import { apiRequest } from "@/lib/api";
import { getToken } from "@/lib/session";

/**
 * Proxies the PDF from the Laravel API. The browser asks Next.js, Next.js adds
 * the token, so the token never has to reach the browser.
 */
export async function GET(_request: Request, context: RouteContext<"/api/pdf/[id]">) {
  const token = await getToken();

  if (!token) {
    return new Response("Not signed in.", { status: 401 });
  }

  const { id } = await context.params;

  try {
    const response = await apiRequest(`/api/invoices/${id}/pdf`, {}, { redirectOnUnauthorized: false });

    return new Response(response.body, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="document-${id}.pdf"`,
      },
    });
  } catch {
    return new Response("The document could not be loaded.", { status: 502 });
  }
}
