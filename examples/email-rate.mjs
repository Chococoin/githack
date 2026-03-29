// GitHack - Email visibility rate study
// Analyzes contributors of a repo and checks how many have a public email
// Usage: node email-rate.mjs <owner> <repo>
// Requires: export GITHUB_TOKEN=your_token

const owner = process.argv[2] || "torvalds";
const repo = process.argv[3] || "linux";
const token = process.env.GITHUB_TOKEN;

if (!token) {
  console.error("You need a GitHub token:");
  console.error("  export GITHUB_TOKEN=your_token");
  process.exit(1);
}

// Step 1: Get recent commit authors from the repo
const query = `
  query RecentContributors($owner: String!, $repo: String!) {
    repository(owner: $owner, name: $repo) {
      defaultBranchRef {
        target {
          ... on Commit {
            history(first: 100) {
              nodes {
                author {
                  user {
                    login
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
  console.error("Error:", errors[0].message);
  process.exit(1);
}

const commits = data.repository.defaultBranchRef.target.history.nodes;
const logins = [...new Set(
  commits
    .map(c => c.author?.user?.login)
    .filter(Boolean)
)];

console.log(`\n  Repo: ${owner}/${repo}`);
console.log(`  Unique contributors (last 100 commits): ${logins.length}\n`);
console.log("  " + "-".repeat(55));

// Step 2: Query each user's public profile for email
let withEmail = 0;
let withoutEmail = 0;

for (const login of logins) {
  const userQuery = `
    query UserInfo($login: String!) {
      user(login: $login) {
        login
        name
        email
        company
      }
    }
  `;

  const userRes = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query: userQuery, variables: { login } }),
  });

  const userData = await userRes.json();
  const user = userData.data?.user;

  if (!user) continue;

  const hasEmail = user.email && user.email.length > 0;
  if (hasEmail) withEmail++;
  else withoutEmail++;

  const emailDisplay = hasEmail ? user.email : "(not public)";
  const marker = hasEmail ? "+" : "-";

  console.log(`  ${marker} @${user.login.padEnd(20)} ${emailDisplay}`);
}

const total = withEmail + withoutEmail;
const rate = total > 0 ? ((withEmail / total) * 100).toFixed(1) : 0;

console.log("\n  " + "-".repeat(55));
console.log(`\n  Results:`);
console.log(`  Total contributors analyzed: ${total}`);
console.log(`  With public email:  ${withEmail} (${rate}%)`);
console.log(`  Without public email: ${withoutEmail} (${(100 - rate).toFixed(1)}%)\n`);
