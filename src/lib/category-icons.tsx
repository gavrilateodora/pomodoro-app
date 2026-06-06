import { BookOpen, Briefcase, Hash, Lightbulb } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Category } from "@/types/focus";

const icons: Record<Category, LucideIcon> = {
  "Work": Briefcase,
  "Study": BookOpen,
  "Personal Project": Lightbulb,
  "Other": Hash,
};

export function CategoryIcon({ category, size = 14 }: { category: Category; size?: number }) {
  const Icon = icons[category];
  return <Icon size={size} />;
}
