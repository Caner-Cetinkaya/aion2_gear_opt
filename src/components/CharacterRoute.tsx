"use client";
import { use } from "react";
import { Dashboard } from "./Dashboard";

export function CharacterRoute({ params }: { params: Promise<{ region: string; server: string; name: string }> }) {
  const { region, server, name } = use(params);
  return <Dashboard region={decodeURIComponent(region)} server={decodeURIComponent(server)} name={decodeURIComponent(name)} />;
}
