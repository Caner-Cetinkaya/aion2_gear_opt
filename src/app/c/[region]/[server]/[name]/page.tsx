import { Suspense } from "react";
import { CharacterRoute } from "@/components/CharacterRoute";

export default function CharacterPage({ params }: PageProps<"/c/[region]/[server]/[name]">) {
  return (
    <Suspense fallback={<p className="mt-6 text-mute">Loading…</p>}>
      <CharacterRoute params={params} />
    </Suspense>
  );
}
