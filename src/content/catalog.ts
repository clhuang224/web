import problems from './generated/problems.json'
import type { RouteCatalog } from '../domain/navigation'
import { blogPath, selectedArticles } from './articles'
import { doodles } from './doodles'
import { guideChapters } from './guide'
import { projects } from './projects'

export const routeCatalog: RouteCatalog = {
  problem: problems.map((problem) => problem.id),
  project: projects.map((project) => project.id),
  drawing: doodles.map((doodle) => doodle.id),
  chapter: guideChapters.map((chapter) => chapter.slug),
  post: selectedArticles.map((article) => blogPath(article.url)),
}
