import { execFileSync } from "child_process";

function hasSecretWriteToken() {
  return Boolean(process.env.PAT || process.env.GH_TOKEN);
}

function setRepoSecret(name, value) {
  const repository = process.env.GITHUB_REPOSITORY;
  const token = process.env.GH_TOKEN || process.env.PAT;

  if (!repository) {
    throw new Error("GITHUB_REPOSITORY 未配置");
  }
  if (!token) {
    throw new Error("PAT/GH_TOKEN 未配置");
  }

  try {
    execFileSync("gh", ["secret", "set", name, "--repo", repository], {
      input: value,
      encoding: "utf8",
      env: {
        ...process.env,
        GH_TOKEN: token,
      },
      stdio: ["pipe", "pipe", "pipe"],
    });
  } catch (error) {
    const detail = String(error.stderr || "").trim() || String(error.message || error);
    let hint = "请检查 PAT / GITHUB_REPOSITORY 配置。";
    if (/401|Bad credentials/i.test(detail)) {
      hint =
        "PAT 已失效或过期：请重新生成 fine-grained PAT（Metadata 只读、Secrets 读写、" +
        "Repository access 仅选择本仓库），更新仓库 Secret PAT 后重试。";
    } else if (/403|Resource not accessible|permission/i.test(detail)) {
      hint =
        "PAT 权限不足：请确认 Repository permissions 中 Secrets 为 Read and write，" +
        "且 Repository access 包含本仓库。";
    }
    throw new Error(`gh secret set ${name} 失败：${detail}\n${hint}`);
  }
}

export { hasSecretWriteToken, setRepoSecret };
