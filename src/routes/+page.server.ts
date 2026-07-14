import type { PageServerLoad } from "./$types";
import { listTodos } from "$lib/server/repositories/todo.repository";
import { listProjects } from "$lib/server/repositories/project.repository";
import { listTags } from "$lib/server/repositories/tag.repository";

export const load: PageServerLoad = () => {
  return {
    todos: listTodos(),
    projects: listProjects(),
    tags: listTags(),
  };
};
