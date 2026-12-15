// Placeholder studio content for NEXORA 3D STUDIO (fictional).
// All prices are illustrative. Replace with real content before launch.

export const studio = {
  name: "NEXORA 3D STUDIO",
  shortName: "NEXORA",
  tagline: "We turn imagination into reality.",
  email: "hello@nexora3d.example",
  phone: "+1 (555) 014-2290",
  address: "Remote-first studio, serving clients worldwide",
  socials: [
    { label: "Instagram", href: "https://instagram.com/nexora3d.example" },
    { label: "Behance", href: "https://behance.net/nexora3d.example" },
    { label: "ArtStation", href: "https://artstation.com/nexora3d.example" },
    { label: "LinkedIn", href: "https://linkedin.com/company/nexora3d-example" },
  ],
};

export const stats = [
  { value: 420, suffix: "+", label: "Projects delivered" },
  { value: 96, suffix: "%", label: "Client return rate" },
  { value: 18, suffix: "", label: "Countries served" },
  { value: 12, suffix: "yrs", label: "Combined experience" },
];

export type ServiceSlug =
  | "3d-character-design"
  | "3d-product-visualization"
  | "3d-modelling"
  | "3d-animation"
  | "environment-design"
  | "game-asset-creation";

export interface Service {
  slug: ServiceSlug;
  title: string;
  summary: string;
  description: string;
  image: string;
  icon: "User" | "Package" | "Box" | "Film" | "Mountain" | "Gamepad2";
  deliverables: string[];
  process: string[];
}

export const services: Service[] = [
  {
    slug: "3d-character-design",
    title: "3D Character Design",
    summary: "Original characters with personality, built for film, games and brands.",
    description:
      "We design stylised and realistic characters from concept sketches to fully sculpted, textured and rigged models. Every character is designed around its silhouette, personality and story role.",
    image: "/images/services/characters.svg",
    icon: "User",
    deliverables: ["Concept sheets", "High-poly sculpt", "Game-ready topology", "PBR textures", "Turnaround renders"],
    process: ["Discovery and references", "Concept and silhouette", "Sculpt and refine", "Texture and surface", "Final delivery"],
  },
  {
    slug: "3d-product-visualization",
    title: "3D Product Visualization",
    summary: "Photoreal product renders that sell before the product ships.",
    description:
      "Studio-quality renders and animations of physical products, packaging and interfaces. We replace expensive photo shoots with controllable, repeatable imagery.",
    image: "/images/services/products.svg",
    icon: "Package",
    deliverables: ["Hero renders", "Lifestyle scenes", "360 turntables", "Packaging mockups", "Multi-angle sets"],
    process: ["Brief and materials", "Modelling from CAD or reference", "Lighting setup", "Render passes", "Retouch and delivery"],
  },
  {
    slug: "3d-modelling",
    title: "3D Modelling",
    summary: "Clean, precise models for production, print, AR and real-time pipelines.",
    description:
      "Hard-surface, organic and architectural modelling with production-ready topology, UVs and naming conventions that your team can build on.",
    image: "/images/services/modelling.svg",
    icon: "Box",
    deliverables: ["Clean topology", "UV unwrap", "LOD chains", "Format exports (FBX, GLB, OBJ)", "Source files"],
    process: ["Spec and reference", "Blockout", "Detail modelling", "Topology and UVs", "Export and QA"],
  },
  {
    slug: "3d-animation",
    title: "3D Animation",
    summary: "Motion that carries your story, from short loops to full sequences.",
    description:
      "Character rigging, keyframe and motion-capture clean-up, and cinematic shot animation for commercials, explainers and social content.",
    image: "/images/services/animation.svg",
    icon: "Film",
    deliverables: ["Character rigs", "Animated loops", "Cinematic shots", "Motion graphics", "Final composited video"],
    process: ["Storyboard", "Animatic", "Blocking", "Polish and timing", "Render and grade"],
  },
  {
    slug: "environment-design",
    title: "Environment Design",
    summary: "Worlds and sets with atmosphere, scale and believable detail.",
    description:
      "Interior and exterior environments for games, films and visualizations, designed for mood, navigation and performance.",
    image: "/images/services/environments.svg",
    icon: "Mountain",
    deliverables: ["Concept art", "Modular kits", "Lighting and atmosphere", "Performance budgets", "Environment renders"],
    process: ["Mood and concept", "Layout and blockout", "Modular build", "Lighting pass", "Optimisation"],
  },
  {
    slug: "game-asset-creation",
    title: "Game Asset Creation",
    summary: "Props, weapons, vehicles and UI-ready assets built for real-time engines.",
    description:
      "Optimised game assets with clean LODs, consistent texel density and naming that drops straight into Unity, Unreal or Roblox pipelines.",
    image: "/images/services/game-assets.svg",
    icon: "Gamepad2",
    deliverables: ["Prop packs", "Weapons and vehicles", "LOD sets", "Texture atlases", "Engine import notes"],
    process: ["Asset list and budgets", "Modelling", "Texturing", "Engine test import", "Handover"],
  },
];

export type ProjectCategory =
  | "Characters"
  | "Products"
  | "Animation"
  | "Environments"
  | "Game Assets";

export const projectCategories: ProjectCategory[] = [
  "Characters",
  "Products",
  "Animation",
  "Environments",
  "Game Assets",
];

export interface Project {
  slug: string;
  title: string;
  category: string;
  client: string;
  year: number;
  summary: string;
  description: string;
  cover: string;
  gallery: string[];
  tools: string[];
  process: string[];
  featured: boolean;
}

export const projects: Project[] = [
  {
    slug: "aurelia-guardian",
    title: "Aurelia Guardian",
    category: "Characters",
    client: "Lumen Interactive",
    year: 2025,
    summary: "A hero character for an action RPG, designed for sculpt-to-game pipelines.",
    description:
      "Aurelia was built to read clearly at gameplay distance while holding up in close-up cinematics. We balanced a strong silhouette with layered armour and expressive facial geometry.",
    cover: "/images/projects/aurelia-guardian.svg",
    gallery: ["/images/projects/aurelia-guardian.svg", "/images/projects/aurelia-guardian-2.svg"],
    tools: ["ZBrush", "Blender", "Substance Painter", "Marmoset Toolbag"],
    process: ["Concept and silhouette study", "High-poly sculpt", "Retopology and UVs", "Texture and material passes", "Turnaround and final renders"],
    featured: true,
  },
  {
    slug: "halo-serum-launch",
    title: "Halo Serum Launch",
    category: "Products",
    client: "Verdant Skin Labs",
    year: 2025,
    summary: "Photoreal hero renders and a 360 turntable for a skincare launch.",
    description:
      "We modelled the bottle and packaging from CAD and lit the set to show the glass refraction the brand was known for. The full set replaced a costly photo shoot.",
    cover: "/images/projects/halo-serum.svg",
    gallery: ["/images/projects/halo-serum.svg", "/images/projects/halo-serum-2.svg"],
    tools: ["Blender", "Cinema 4D", "Redshift", "Photoshop"],
    process: ["CAD import and cleanup", "Material and glass setup", "Studio lighting", "Render passes", "Retouch and delivery"],
    featured: true,
  },
  {
    slug: "orbit-brand-film",
    title: "Orbit Brand Film",
    category: "Animation",
    client: "Orbit Mobility",
    year: 2024,
    summary: "A 45-second cinematic brand film with stylised motion and sound-synced cuts.",
    description:
      "A short film that introduces a new electric scooter line through a sequence of orbiting camera moves and rhythm-led edits.",
    cover: "/images/projects/orbit-film.svg",
    gallery: ["/images/projects/orbit-film.svg", "/images/projects/orbit-film-2.svg"],
    tools: ["Blender", "After Effects", "DaVinci Resolve"],
    process: ["Storyboard and animatic", "Blocking and camera", "Polish and timing", "Render and grade"],
    featured: true,
  },
  {
    slug: "ashfall-highlands",
    title: "Ashfall Highlands",
    category: "Environments",
    client: "Ember Studios",
    year: 2025,
    summary: "A modular volcanic environment kit with atmospheric lighting.",
    description:
      "A fully modular set of terrain, ruins and vegetation, built within a strict draw-call budget and lit for dusk and night scenes.",
    cover: "/images/projects/ashfall.svg",
    gallery: ["/images/projects/ashfall.svg", "/images/projects/ashfall-2.svg"],
    tools: ["Unreal Engine 5", "Blender", "Substance Designer"],
    process: ["Concept and mood boards", "Modular layout", "Asset build", "Lighting and fog", "Performance pass"],
    featured: true,
  },
  {
    slug: "neon-drift-vehicles",
    title: "Neon Drift Vehicles",
    category: "Game Assets",
    client: "Pixel Harbor",
    year: 2024,
    summary: "A set of 12 optimised vehicles with LODs for a racing game.",
    description:
      "Twelve vehicles with three LOD levels each, shared texture atlases and engine-ready naming for a mobile racing title.",
    cover: "/images/projects/neon-drift.svg",
    gallery: ["/images/projects/neon-drift.svg", "/images/projects/neon-drift-2.svg"],
    tools: ["Blender", "Substance Painter", "Unity"],
    process: ["Asset list and budgets", "Hard-surface modelling", "LOD generation", "Atlas texturing", "Engine test import"],
    featured: false,
  },
  {
    slug: "kinetic-sneaker",
    title: "Kinetic Sneaker",
    category: "Products",
    client: "Stride Athletics",
    year: 2025,
    summary: "A product visualization series for a performance sneaker launch.",
    description:
      "Macro detail renders and motion studies showing the sole structure and material layers, used across paid social and retail displays.",
    cover: "/images/projects/kinetic-sneaker.svg",
    gallery: ["/images/projects/kinetic-sneaker.svg", "/images/projects/kinetic-sneaker-2.svg"],
    tools: ["Blender", "Marvelous Designer", "Redshift"],
    process: ["Reference capture", "Modelling and materials", "Macro lighting", "Motion study", "Delivery package"],
    featured: false,
  },
  {
    slug: "sentinel-character-rig",
    title: "Sentinel Character Rig",
    category: "Animation",
    client: "Forge Games",
    year: 2024,
    summary: "A production rig and animation set for a mech pilot character.",
    description:
      "A rig with clean deformation and a library of 60 animations covering locomotion, combat and idle states.",
    cover: "/images/projects/sentinel-rig.svg",
    gallery: ["/images/projects/sentinel-rig.svg", "/images/projects/sentinel-rig-2.svg"],
    tools: ["Blender", "Rigify", "Mixamo cleanup", "Unreal Engine 5"],
    process: ["Rig design", "Skinning and deformation tests", "Animation library", "Engine integration"],
    featured: false,
  },
  {
    slug: "canopy-observatory",
    title: "Canopy Observatory",
    category: "Environments",
    client: "Northwind Parks",
    year: 2023,
    summary: "A stylised forest observatory set for an interactive park experience.",
    description:
      "An interior and exterior environment combining timber architecture with a living canopy, built for real-time walkthroughs.",
    cover: "/images/projects/canopy.svg",
    gallery: ["/images/projects/canopy.svg", "/images/projects/canopy-2.svg"],
    tools: ["Unreal Engine 5", "Blender", "Quixel Megascans"],
    process: ["Concept and layout", "Architectural modelling", "Vegetation and scatter", "Lighting and optimisation"],
    featured: false,
  },
];

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  company: string;
}

export const testimonials: Testimonial[] = [
  {
    quote: "NEXORA turned a rough concept into a character our whole team fell in love with. The handover files were clean and ready to ship.",
    name: "Daniel Okafor",
    role: "Art Director",
    company: "Lumen Interactive",
  },
  {
    quote: "Our product renders replaced three photo shoots. The turnaround was fast and every revision was handled calmly.",
    name: "Priya Raman",
    role: "Head of Marketing",
    company: "Verdant Skin Labs",
  },
  {
    quote: "They understood our pipeline immediately. The LODs and atlases dropped into our engine without a single fix.",
    name: "Marco Lindqvist",
    role: "Technical Producer",
    company: "Pixel Harbor",
  },
];

export const team = [
  { name: "Ada Mensah", role: "Creative Director", bio: "Leads concept and art direction across every project, with a background in film VFX." },
  { name: "Kenji Arai", role: "Lead 3D Artist", bio: "Specialises in character sculpting and real-time asset pipelines." },
  { name: "Lena Brandt", role: "Motion Lead", bio: "Animator and editor focused on brand films and cinematic sequences." },
  { name: "Tomas Ruiz", role: "Environment Artist", bio: "Builds modular worlds and lighting setups tuned for performance." },
];

export const tools = [
  { name: "Blender", use: "Modelling, rigging and animation" },
  { name: "ZBrush", use: "High-detail sculpting" },
  { name: "Substance Painter", use: "Texturing and materials" },
  { name: "Unreal Engine 5", use: "Real-time environments and cinematics" },
  { name: "Cinema 4D", use: "Motion design and product renders" },
  { name: "Redshift", use: "GPU rendering" },
];

export const processSteps = [
  { title: "Discover", text: "We learn your goals, audience and constraints in a focused brief." },
  { title: "Concept", text: "Sketches, silhouettes and mood boards give everyone a shared direction." },
  { title: "Create", text: "Modelling, texturing and animation with regular review checkpoints." },
  { title: "Deliver", text: "Clean, documented files and renders delivered in the formats you need." },
];

export interface PricingPackage {
  name: "Starter" | "Professional" | "Enterprise";
  price: string;
  note: string;
  features: string[];
  highlighted: boolean;
}

export const pricing: PricingPackage[] = [
  {
    name: "Starter",
    price: "$1,200",
    note: "Illustrative price, one deliverable",
    features: ["Basic 3D modelling", "One project deliverable", "Basic revisions (2 rounds)", "Standard file formats"],
    highlighted: false,
  },
  {
    name: "Professional",
    price: "$4,800",
    note: "Illustrative price, multiple deliverables",
    features: ["Advanced 3D modelling", "High-quality rendering", "Multiple deliverables", "Revisions (4 rounds)", "Source files included"],
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    note: "Scoped to your project",
    features: ["Custom creative projects", "Advanced animation", "Commercial deliverables", "Priority support", "Dedicated producer"],
    highlighted: false,
  },
];

export const faqs = [
  { q: "How long does a typical project take?", a: "A single character or product set usually takes 2 to 4 weeks. Animation and environment projects are scoped individually and typically run 4 to 10 weeks." },
  { q: "Do you work with game engines?", a: "Yes. We deliver for Unity, Unreal Engine and Roblox, with LODs, atlases and engine-ready naming." },
  { q: "Who owns the files after delivery?", a: "Clients own the final deliverables. Licensing terms are agreed in writing before work begins." },
  { q: "How many revisions are included?", a: "Starter includes two rounds, Professional includes four, and Enterprise revisions are agreed in the scope." },
  { q: "Can you work from our existing references?", a: "Absolutely. Reference packs, brand guidelines and CAD files are all useful. We confirm what we need during discovery." },
  { q: "How do payments work?", a: "Projects are invoiced in milestones, usually 50% to start and 50% on delivery. Enterprise schedules are set in the contract." },
];

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readMinutes: number;
  image: string;
  body: string[];
}

export const posts: BlogPost[] = [
  {
    slug: "why-silhouettes-matter-in-character-design",
    title: "Why silhouettes matter more than detail in character design",
    excerpt: "A strong silhouette reads at a glance, at any distance, on any screen.",
    category: "Process",
    date: "2026-03-12",
    readMinutes: 5,
    image: "/images/blog/silhouette.svg",
    body: [
      "Before we add a single button or strap, we check the silhouette. Fill the character with solid black and ask whether you can still tell who it is.",
      "Games and films both rely on this. A character seen from across a room or at thumbnail size needs a clear outline and a distinct gesture.",
      "Detail comes second. Once the shape works, we layer materials, wear and small shapes that reward a closer look.",
    ],
  },
  {
    slug: "choosing-a-renderer-for-product-visuals",
    title: "Choosing a renderer for product visuals",
    excerpt: "GPU or CPU, real-time or path traced. How we pick the right tool for each brief.",
    category: "Tools",
    date: "2026-02-04",
    readMinutes: 7,
    image: "/images/blog/renderer.svg",
    body: [
      "The renderer should fit the deadline and the look. Real-time engines are excellent for interactive work. Path tracers are better for glass, liquids and soft shadows.",
      "We compare render times on a test shot before committing. A ten-minute test saves days later.",
      "Whatever renderer you choose, keep the scene units, colour space and camera lens consistent across the whole set.",
    ],
  },
  {
    slug: "modular-environments-for-small-teams",
    title: "Modular environments for small teams",
    excerpt: "How a small kit of well-made pieces can build a whole world without blowing the budget.",
    category: "Industry",
    date: "2026-01-19",
    readMinutes: 6,
    image: "/images/blog/modular.svg",
    body: [
      "Modular kits let a small team build large worlds. Walls, floors and props snap together on a shared grid.",
      "The trick is a shared grid size and a texel density budget. Agree both before the first asset is modelled.",
      "Plan variations early. Two or three colour and damage variants of each piece make the world feel less repetitive.",
    ],
  },
];

export const blogCategories = ["Process", "Tools", "Industry"] as const;
