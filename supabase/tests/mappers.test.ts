// Checks that database rows map to the shapes the pages expect.
// Run with: NEXT_PUBLIC_SUPABASE_URL=https://abc.supabase.co node --conditions=react-server --import tsx supabase/tests/mappers.test.ts
import assert from "node:assert/strict";
import { mapPost, mapProject, mapService } from "../../src/lib/content";

const project = mapProject({
  slug: "aurelia",
  title: "Aurelia",
  summary: "Summary",
  description: "Description",
  client_name: "Lumen",
  year: 2025,
  cover_path: "projects/aurelia/cover.webp",
  tools: ["Blender"],
  process_steps: ["Sculpt"],
  is_featured: true,
  project_categories: { name: "Characters" },
  project_images: [
    { storage_path: "projects/aurelia/b.webp", alt_text: "b", sort_order: 1 },
    { storage_path: "projects/aurelia/a.webp", alt_text: "a", sort_order: 0 },
  ],
});
assert.equal(project.category, "Characters");
assert.equal(project.cover, "https://abc.supabase.co/storage/v1/object/public/project-media/projects/aurelia/cover.webp");
assert.deepEqual(project.gallery, [
  "https://abc.supabase.co/storage/v1/object/public/project-media/projects/aurelia/a.webp",
  "https://abc.supabase.co/storage/v1/object/public/project-media/projects/aurelia/b.webp",
], "gallery sorted by sort_order");

// Category as an array embed (PostgREST sometimes returns arrays) and no images.
const bare = mapProject({
  slug: "bare", title: "Bare", summary: "s", description: "", client_name: "", year: null,
  cover_path: null, tools: null, process_steps: null, is_featured: false,
  project_categories: [{ name: "Products" }], project_images: [],
});
assert.equal(bare.category, "Products");
assert.equal(bare.cover, "/images/projects/ashfall.svg", "falls back to placeholder cover");
assert.deepEqual(bare.gallery, [bare.cover]);
assert.deepEqual(bare.tools, []);

const service = mapService({
  slug: "3d-modelling", title: "3D Modelling", summary: "s", description: "d",
  image_path: null, deliverables: ["A"], process_steps: null,
});
assert.equal(service.image, "/images/services/modelling.svg");
assert.deepEqual(service.process, []);

const post = mapPost({
  slug: "post", title: "Post", excerpt: "e", body: "First para.\n\nSecond para.\n\n\nThird.",
  featured_image_path: null, published_at: "2026-03-12T10:00:00+00:00", read_minutes: 4,
  blog_categories: null,
});
assert.deepEqual(post.body, ["First para.", "Second para.", "Third."]);
assert.equal(post.date, "2026-03-12");
assert.equal(post.category, "Journal");

console.log("mapper checks passed (4 groups)");
