
const BASE_URL = "https://diwiseglobal.com";

export default async function sitemap() {
  const staticPages = [
    "",
    "/about",
    "/contact",
    "/blogs",
  ];

  const staticUrls = staticPages.map((page) => ({
    url: `${BASE_URL}${page}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: page === "" ? 1 : 0.8,
  }));

  let blogUrls = [];

  try {
    const API_URL = process.env.NEXT_PUBLIC_API_URL;

    if (!API_URL) {
      throw new Error("NEXT_PUBLIC_API_URL is missing");
    }

    const response = await fetch(
      `${API_URL.replace(/\/+$/, "")}/blog/getallblogs`,
      {
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const result = await response.json();

    const blogs = Array.isArray(result) ? result : [];

    console.log("TOTAL BLOGS:", blogs.length);

    blogUrls = blogs
      .filter((item) => item?.data?.title)
      .map((item) => {
        const post = item.data;

        const slug = encodeURIComponent(
          post.title.split(" ").join("_")
        );

        const parsedDate = new Date(post.date);

        return {
          url: `${BASE_URL}/blogdetails?slug=${slug}`,
          lastModified: Number.isNaN(parsedDate.getTime())
            ? new Date()
            : parsedDate,
          changeFrequency: "weekly",
          priority: 0.8,
        };
      });

    console.log("GENERATED BLOG URLS:", blogUrls.length);

  } catch (error) {
    console.error("SITEMAP ERROR:", error);
  }

  return [...staticUrls, ...blogUrls];
}
