import { portfolio } from "@/content/portfolio";

export type WorkPiece = {
  id: string;
  title: string;
  category: string;
  images: string[];
};

export function workPieces(): WorkPiece[] {
  return portfolio.flatMap((group, groupIndex) =>
    group.projects.map((project, projectIndex) => ({
      id: `${groupIndex}-${projectIndex}`,
      title: project.title.trim() || group.title,
      category: group.title,
      images: project.images,
    })),
  );
}
