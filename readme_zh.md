[English](README.md) · 简体中文

# Paley 竞赛图与非传递骰子

[中文互动网页](https://hayashi-nakahana.github.io/Paley-Tournaments-and-Dice/?lang=zh) · [英文论文（PDF）](proof/paper/main.pdf) · [论文源码与参考文献](proof/paper/)

**林建华 (Jianhua Lin)** · 独立研究者 · [hayasi25252@outlook.com](mailto:hayasi25252@outlook.com)

从 3947 枚骰子中任挑七枚，总能找到另一枚，分别战胜它们的概率都超过一半。这里每枚骰子有 **351 个等概率面**，数学期望都是 **692,699**。以 [273 号和 2 号](https://hayashi-nakahana.github.io/Paley-Tournaments-and-Dice/atlas.html?q=3947&faces=351&die=273&vs=2&lang=zh)为例，273 号有 61,601 种胜局和 61,600 种负局，只相差一种结果。

## 计算结果

本项目的穷举计算得到 **a(7) = 3947**，作为 [OEIS A362137](https://oeis.org/A362137) 的扩展提议。

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| a(n) | 1 | 3 | 7 | 19 | 67 | 331 | 1163 | **3947** |

取阶数 q 模 4 余 3 的有限域。当 j − i 是非零平方时，从 i 向 j 连一条有向边。Schütte 性质 S₇ 要求任意七个顶点都有共同前驱。3947 这个最小阶数结论限于 Paley 竞赛图。对一般竞赛图，它给出最小阶数的上界。

| 计算材料 | 范围 |
|---|---|
| [素数阶反例](data/prime-counterexamples.csv) | 277 个无共同前驱的七元组 |
| [其他素数幂阶反例](data/prime-power-counterexamples.json) | 27、243、343、1331、2187 |
| [3947 阶记录](data/result.json) | C++ 穷举完成 167,953 个区间，累计访问 1,025,445,938 次五元组 |
| [351 面构造](Dice/3947x351/) | 循环平移构造，恰好用尽 1 至 1,385,397 的所有整数各一次 |
| [445 面构造](Dice/3947x445/) | 较早的等期望退火构造 |
| [1873 面构造](Dice/3947x1873/) | 英文预印本引用的原始构造 |

正面结果来自 C++ 穷举。另一路 SAT 搜索没有独立完成。[英文论文](proof/paper/main.pdf)介绍了搜索方法。[Lean 形式化](proof/lean/)尚在规划中。目前没有形式化证书，也没有声称使用第二套独立实现完成正面复核。

## 验证

在仓库根目录使用 Python 3.9 以上版本及 C++17 编译器，不要关闭 Python 断言。

```sh
shasum -a 256 -c data/SHA256SUMS
python3 src/check.py
sh src/dice/verify.sh 351 445
sh src/dice/cyclic/reproduce.sh 351
sh src/dice/3947x445/reproduce.sh
```

快速检查覆盖 282 个较小阶数的反例和分块索引。骰子验证器核对全表面值是否互异、各行是否等和、每一对骰子的胜负是否符合 Paley 方向。每套表都检查 7,787,431 对，并将胜局数分布与 [351 面报告](data/verification-3947x351.json)和 [445 面报告](data/verification-3947x445.json)比较。两条复现命令会分别重建并逐字节核对面值表。这些检查均可离线运行。

完整复算使用原引擎，可能需要数小时以上。每个区间都要完成并与原记录逐一比对。

```sh
c++ -std=c++17 -O3 src/engine.cpp -o engine
python3 src/check.py --replay
```

手动工作流 **Full C++ replay** 分成 16 份，需全部通过。仅检查日志不会重新执行穷举。

## 骰子与互动网页

[351 面构造](Dice/3947x351/)把 174 个低面与 174 个高面配成对，再加中间三面。循环平移时，每对面值之和与中间三面的总和都保持不变。每枚骰子的面值和都是 243,137,349。351 面给出了一个可行上界，最少面数仍未确定。

比较两枚骰子需要统计全部 351² 种掷骰结果。将面值分别排序后只比较同一列，会让 3,608,152 对骰子的胜负方向颠倒。[下载完整面值表](https://raw.githubusercontent.com/Hayashi-NakaHana/Paley-Tournaments-and-Dice/main/Dice/3947x351/dice-3947x351.txt)或[查看示例对局](https://hayashi-nakahana.github.io/Paley-Tournaments-and-Dice/atlas.html?q=3947&faces=351&die=273&vs=2&lang=zh)。

较早的 [445 面表](Dice/3947x445/)由[李有华的 481 面表](https://github.com/YouhuaLi/Intransitive_dice/blob/78d15b7f848c91f0906b07307c02ebafe8d0bedd/best_results/paley_3947_481.txt)压缩而来。英文预印本描述了较早的 [1873 面构造](Dice/3947x1873/)。复现附录时，请使用现在的路径 `Dice/3947x1873/dice-3947x1873.txt`，注意首字母 D 大写。

运行以下命令后打开[本地网页](http://127.0.0.1:8047/)。

```sh
python3 src/site.py
python3 -m http.server 8047 --directory _site --bind 127.0.0.1
```

部署时将 GitHub Pages 来源设为 GitHub Actions。[网页](website/)提供中英文切换、两种选骰模式、四种电脑策略。骰子从 0 编号。可对照理论值和模拟值观察单挑胜率、多人夺冠率和期望排名。分别克制其他人不保证多人同掷时夺冠。

互动讲解从三枚骰子的循环克制开始，直到 3947 阶竞赛图。在部署后的网站打开 `atlas.html?q=3947&faces=351&die=273&vs=2&lang=zh` 可查阅面值。构建时每 16 枚分组，图鉴按需加载。游戏在主页的 `#play`。

七骰例来自 M. Oskar van Deventer，十九骰数据取自 [Michael Purcell 表 7](https://doi.org/10.1080/00029890.2023.2178218)。通过 [Youhua Li 的汇总](https://github.com/YouhuaLi/Intransitive_dice) 找到 [SteefCoder 的 FAS 构造](https://github.com/SteefCoder/nontransitive-dice/tree/42eb35998dff284a7852084a4422971bd167b7b9/tournaments/n-player/best_results)。网页保留 67、331、1163 阶各列的相对次序，重新分配整数面值使期望相等。运行 `node website/verify.mjs` 可以检查六组小规模数据。网页展示参考 [Greedy Queens](https://greedyqueens.com/)。

## 搜索程序

只需 [174 个偏移量和两列排列](data/offsets-3947x351.txt)，就能重建整套 351 面面值表。详见[构造公式、生成程序与搜索说明](src/dice/cyclic/)。

445 面构造的[搜索代码](src/dice/3947x445/search.cpp)和[使用方法](src/dice/3947x445/#exploring-other-face-counts)可从保存的顺序继续搜索。以下说明针对预印本的 1873 面路线。

[英文版搜索命令](README.md#original-1873-face-search)列出了生成与压缩步骤。建议使用 Python 3.11 虚拟环境、gzip 和[指定的依赖版本](src/dice/requirements.txt)。可从已有排列模板开始，也可以重新退火搜索。优化程序单轮上限约 8 小时，输出到 `work/search`。原始设置会跳过错误对局超过 45,000 对的候选。随机搜索无法保证重新得到完全相同的面值或面数。

## 致谢及许可

林建华负责研究指导并提供方法，GPT 协助编写程序、核验反例和整理材料。引用信息见 [CITATION.cff](CITATION.cff)。

原创代码和工作流使用 [MIT](LICENSE)。原创文字及可授权的数据使用 [CC BY 4.0](LICENSE-CC-BY-4.0)。第三方材料保留原有权利。
