// GitHack - Build contributor database by interest area
// Usage: node build-db.mjs
// Requires: export GITHUB_TOKEN=your_token

const token = process.env.GITHUB_TOKEN;

if (!token) {
  console.error("You need a GitHub token:");
  console.error("  export GITHUB_TOKEN=your_token");
  process.exit(1);
}

const categories = {
  education: [
    { owner: "freeCodeCamp", repo: "freeCodeCamp" },
    { owner: "TheOdinProject", repo: "curriculum" },
    { owner: "codecademy", repo: "docs" },
    { owner: "firstcontributions", repo: "first-contributions" },
    { owner: "trekhleb", repo: "javascript-algorithms" },
    { owner: "kamranahmedse", repo: "developer-roadmap" },
  ],
  blockchain: [
    { owner: "ethereum", repo: "go-ethereum" },
    { owner: "OpenZeppelin", repo: "openzeppelin-contracts" },
    { owner: "foundry-rs", repo: "foundry" },
    { owner: "solana-labs", repo: "solana" },
    { owner: "ethereum", repo: "EIPs" },
  ],
  nft_defi: [
    { owner: "ProjectOpenSea", repo: "seaport" },
    { owner: "Uniswap", repo: "v3-core" },
    { owner: "aave", repo: "aave-v3-core" },
    { owner: "chiru-labs", repo: "ERC721A" },
    { owner: "ensdomains", repo: "ens-contracts" },
    { owner: "thirdweb-dev", repo: "contracts" },
  ],
  web2_core: [
    { owner: "torvalds", repo: "linux" },
    { owner: "microsoft", repo: "vscode" },
    { owner: "facebook", repo: "react" },
    { owner: "nodejs", repo: "node" },
  ],
};

async function getContributors(owner, repo) {
  const query = `
    query ($owner: String!, $repo: String!) {
      repository(owner: $owner, name: $repo) {
        defaultBranchRef {
          target {
            ... on Commit {
              history(first: 100) {
                nodes {
                  author {
                    user {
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
            }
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
    console.error(`  Error on ${owner}/${repo}: ${errors[0].message}`);
    return [];
  }

  const commits = data.repository?.defaultBranchRef?.target?.history?.nodes || [];
  const seen = new Set();
  const users = [];

  for (const c of commits) {
    const user = c.author?.user;
    if (!user || !user.login || seen.has(user.login)) continue;
    seen.add(user.login);
    users.push({
      login: user.login,
      name: user.name || null,
      email: user.email || null,
      bio: user.bio || null,
      company: user.company || null,
      location: user.location || null,
      website: user.websiteUrl || null,
    });
  }

  return users;
}

// Build the database
const db = {}; // login -> { profile, categories, repos }

for (const [category, repos] of Object.entries(categories)) {
  console.log(`\nScanning: ${category}`);

  for (const { owner, repo } of repos) {
    process.stdout.write(`  ${owner}/${repo}...`);
    const users = await getContributors(owner, repo);
    console.log(` ${users.length} contributors`);

    for (const user of users) {
      if (!db[user.login]) {
        db[user.login] = {
          ...user,
          categories: new Set(),
          repos: [],
        };
      }
      db[user.login].categories.add(category);
      db[user.login].repos.push(`${owner}/${repo}`);

      // Update profile if we got more info
      if (user.email && !db[user.login].email) db[user.login].email = user.email;
      if (user.name && !db[user.login].name) db[user.login].name = user.name;
      if (user.bio && !db[user.login].bio) db[user.login].bio = user.bio;
    }
  }
}

// Convert Sets to arrays for JSON
const output = {};
for (const [login, data] of Object.entries(db)) {
  output[login] = {
    ...data,
    categories: [...data.categories],
  };
}

// Stats
const total = Object.keys(output).length;
const withEmail = Object.values(output).filter((u) => u.email).length;
const multiCategory = Object.values(output).filter((u) => u.categories.length > 1);

console.log("\n" + "=".repeat(55));
console.log(`Total unique contributors: ${total}`);
console.log(`With public email: ${withEmail} (${((withEmail / total) * 100).toFixed(1)}%)`);
console.log(`Active in multiple categories: ${multiCategory.length}`);

if (multiCategory.length > 0) {
  console.log("\nCross-category contributors:");
  for (const u of multiCategory) {
    console.log(`  @${u.login} -> [${u.categories.join(", ")}]`);
    console.log(`    Repos: ${u.repos.join(", ")}`);
  }
}

// Save database
const fs = await import("fs");
fs.writeFileSync("data/contributors.json", JSON.stringify(output, null, 2));
console.log("\nDatabase saved to data/contributors.json");

// Save graph data
const nodes = [];
const links = [];

// Category nodes
const catColors = {
  education: "#4CAF50",
  blockchain: "#FF9800",
  nft_defi: "#9C27B0",
  web2_core: "#2196F3",
};

for (const cat of Object.keys(categories)) {
  nodes.push({ id: cat, type: "category", label: cat.replace("_", " / "), color: catColors[cat] });
}

// User nodes (only those with email or multi-category)
for (const [login, data] of Object.entries(output)) {
  if (data.email || data.categories.length > 1) {
    nodes.push({
      id: login,
      type: "user",
      label: data.name || `@${login}`,
      email: data.email,
      categories: data.categories,
      repos: data.repos,
    });

    for (const cat of data.categories) {
      links.push({ source: login, target: cat });
    }
  }
}

const graph = { nodes, links };
fs.writeFileSync("data/graph.json", JSON.stringify(graph, null, 2));
console.log("Graph data saved to data/graph.json");
