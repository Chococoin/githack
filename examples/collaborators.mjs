// GitHack - List collaborators and their public info for a given repo
// Usage: node collaborators.mjs <owner> <repo>
// Requires: export GITHUB_TOKEN=your_token

const owner = process.argv[2] || "Chococoin";
const repo = process.argv[3] || "githack";
const token = process.env.GITHUB_TOKEN;

if (!token) {
  console.error("You need a GitHub token:");
  console.error("  export GITHUB_TOKEN=your_token");
  process.exit(1);
}

const query = `
  query RepoCollaborators($owner: String!, $repo: String!) {
    repository(owner: $owner, name: $repo) {
      name
      collaborators(first: 20) {
        nodes {
          login
          name
          email
          bio
          company
          location
          websiteUrl
        }
      }
    }
  }
`;

const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: {
    Authorization: `bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ query, variables: { owner, repo } }),
});

const { data, errors } = await res.json();

if (errors) {
  console.error("Error:", errors[0].message);
  process.exit(1);
}

const repoData = data.repository;
if (!repoData || !repoData.collaborators) {
  console.error("Could not access collaborators. You may need admin access to this repo.");
  process.exit(1);
}

const collaborators = repoData.collaborators.nodes;

console.log(`\n  Collaborators for ${owner}/${repo} (${collaborators.length})\n`);
console.log("  " + "-".repeat(50));

for (const user of collaborators) {
  console.log(`\n  @${user.login}`);
  if (user.name) console.log(`  Name:     ${user.name}`);
  if (user.email) console.log(`  Email:    ${user.email}`);
  if (user.bio) console.log(`  Bio:      ${user.bio}`);
  if (user.company) console.log(`  Company:  ${user.company}`);
  if (user.location) console.log(`  Location: ${user.location}`);
  if (user.websiteUrl) console.log(`  Website:  ${user.websiteUrl}`);
}

console.log("\n  " + "-".repeat(50));
console.log(`\n  Note: email only shows if the user made it public in their profile.\n`);
