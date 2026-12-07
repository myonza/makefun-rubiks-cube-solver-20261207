# Make.fun 3×3 魔方解题器

一个离线批量求解入口：读取 10 个 3×3 魔方 facelet 状态，逐个写出合法转动序列。实现使用随项目提交的 `min2phase.js`，没有网络请求、运行时 npm 安装或外部运行依赖。

## 运行方式

赛事环境提供 `/input/i001` 至 `/input/i010`，每个目录中有 `cube.txt`；每个文件应包含 54 个按 `U R F D L B` 面序排列的 facelet 字符。启动入口：

```sh
node main.ts
```

程序将把答案写至 `/output/i001/solution.txt` 至 `/output/i010/solution.txt`。答案使用标准 `U R F D L B` 转动记号，每个 token 可带 `2` 或 `'`；入口会检查输入长度、各面的九个字符、输出记号及单个答案的字节上限。

## 求解与确定性

入口先初始化 pruning tables 一次，再按固定的 `i001`–`i010` 顺序求解。搜索深度固定为 21，探测阈值固定为 10,000；算法不调用随机数、不依赖当前时间，也不会访问网络。每个输入都独立生成同样的搜索结果，输出文件统一为 UTF-8 和末尾换行。

## 离线验证

使用 Node.js **v22.23.5** 对入口做了端到端测试。两组各 10 题的本地离线输入（固定测试 scramble 和本地固定种子生成的 16–18 步合法 scramble）都成功求解；通过 cubejs 1.3.2 独立回放后均回到还原态。对同一批 10 题进行两次全新进程运行，输出文件逐字节一致。第二组样例平均解长为 17.3 步，两次运行分别约 6.2 秒和 6.3 秒。

这些是本地合成测试，不是赛事官方 practice 数据；实际赛场机器耗时可能不同。环境、限制和入口约定以 [赛事说明](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206) 为准。

## 许可证与第三方来源

本项目入口及项目文档采用 GNU GPL v3 only（SPDX：`GPL-3.0-only`）；完整文本见根目录 [`LICENSE`](LICENSE)。OSI 将 GNU GPL version 3 列为批准许可：[OSI GPL-3.0 页面](https://opensource.org/license/gpl-3.0)。

求解器来源：[cs0x7f/min2phase.js](https://github.com/cs0x7f/min2phase.js)。上游 `package.json` 的许可字段是 `(MIT or GPL-3.0)`，上游 README 同时包含 GPLv3 与 MIT 声明。本组合仓库选择上游允许的 GPLv3 路径；原始 [上游许可证](vendor/LICENSE) 和 [上游 README](vendor/UPSTREAM-README.md) 均保留，未改写或删除上游版权与双许可说明。更多逐项说明见 [`NOTICE`](NOTICE)。
