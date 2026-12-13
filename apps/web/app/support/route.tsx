import { redirect } from "next/navigation";
import { CONTACT_URL } from "@/lib/site";

export async function GET() {
  redirect(CONTACT_URL);
}
