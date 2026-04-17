import { redirect } from "next/navigation";

/** Single sign-in entry: marketing `/login` URLs forward to dashboard auth. */
export default function LoginRedirectPage() {
  redirect("/dashboard/login");
}
