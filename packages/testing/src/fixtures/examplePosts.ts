import type { Post } from '@app/core/schemas/postSchema';

const examplePosts = [
  { description: 'Example description 1', id: 1, name: 'Example post 1' },
  { description: 'Example description 2', id: 2, name: 'Example post 2' },
  { description: 'Example description 3', id: 3, name: 'Example post 3' },
] as const satisfies readonly Post[];

export default examplePosts;
