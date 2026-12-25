// www.aarthabusinesssuite.com -> aarthabusinesssuite.com, keeping the page and its options.
export default {
  fetch(request) {
    const url = new URL(request.url);
    url.protocol = "https:";
    url.hostname = "aarthabusinesssuite.com";
    url.port = "";
    return new Response(null, {
      status: 301,
      headers: { Location: url.href, "Cache-Control": "public, max-age=3600" },
    });
  },
};
