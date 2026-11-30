import { redirect } from "next/navigation";

// School pages live at /teams/[schoolId] now. Older links to /teams
// (home feed, follow list) go to Sacramento State, the page /teams used to show.
export default function TeamsIndexPage() {
  redirect("/teams/sac-state");
}
