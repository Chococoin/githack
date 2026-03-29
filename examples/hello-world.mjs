// GitHack - Hello World: Last commit by a user
// Usage: node hello-world.mjs <username>
// Requires: export GITHUB_TOKEN=your_token

const username = process.argv[2] || "torvalds";
const token = process.env.GITHUB_TOKEN;

if (!token) {
  console.error("You need a GitHub token:");
  console.error("  export GITHUB_TOKEN=your_token");
  console.error("Create one at: https://github.com/settings/tokens");
  process.exit(1);
}

const query = `
  query LastCommit($login: String!) {
    user(login: $login) {
      name
      login
      contributionsCollection {
        commitContributionsByRepository(maxRepositories: 1) {
          repository {
            name
            owner {
              login
            }
            defaultBranchRef {
              target {
                ... on Commit {
                  history(first: 1) {
                    nodes {
                      message
                      committedDate
                      additions
                      deletions
                      url
                    }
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
  body: JSON.stringify({ query, variables: { login: username } }),
});

const { data, errors } = await res.json();

if (errors) {
  console.error("Error:", errors[0].message);
  process.exit(1);
}

const user = data.user;
if (!user) {
  console.error(`User "${username}" not found.`);
  process.exit(1);
}

const repos = user.contributionsCollection.commitContributionsByRepository;

console.log(`\n  Hi! I'm ${user.name || user.login} (@${user.login})\n`);

if (repos.length === 0) {
  console.log("  No recent public commits.\n");
  process.exit(0);
}

const repo = repos[0].repository;
const commit = repo.defaultBranchRef?.target?.history?.nodes?.[0];

if (!commit) {
  console.log(`  Last active repo: ${repo.owner.login}/${repo.name}`);
  console.log("  (could not fetch the commit)\n");
  process.exit(0);
}

console.log(`  Last commit in: ${repo.owner.login}/${repo.name}`);
console.log(`  Message:  ${commit.message.split("\n")[0]}`);
console.log(`  Date:     ${new Date(commit.committedDate).toLocaleString()}`);
console.log(`  Changes:  +${commit.additions} -${commit.deletions}`);
console.log(`  Link:     ${commit.url}\n`);
