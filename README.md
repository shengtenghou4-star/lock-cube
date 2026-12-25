# Lock Cube · 互锁方块

Rotate four interlocking puzzles, step through their solutions and print your own pieces.

先看不出缝隙，再看每一步怎么拆。

**[Open in browser · 在线体验](https://huggingface.co/spaces/shengtenghou4/lock-cube)** · [Offline ZIP · 离线包](https://github.com/shengtenghou4-star/lock-cube/releases/download/v1.0.0-rc.1/lock-cube-v1.0.0-rc.1.zip) · [Report an issue](https://github.com/shengtenghou4-star/lock-cube/issues)

Rotate four designs, isolate a part and play to the first separation. Download the full move sequence. STL variants are provided without physical fit tests.

Download the ZIP, extract it and open index.html. Usage counters are off by default and stay in this browser when enabled.

![Lock Cube](preview.jpg)

## 快速开始

解压后直接打开 index.html。建议使用近期桌面版 Edge 或 Chrome，主功能可断网使用。

拖动旋转，点字母单独看零件，再点一次恢复。四套方案首组脱离分别为 15、18、41、43 步。网页播放到首次分离。JSON 含后续完整步骤。字母加号表示一组一起平移，out 表示沿该轴移出。分离后先拆移出组，再拆剩余组。

## 范围和限制

print 目录提供 72 个 STL。每套选相同间隙、相同朝向版本的一组打印，避免重复打印。只验证格点平移，未实物试打或测试摩擦。运行 python build.py 会对 codes.tsv 四套编码重新求解。

## 数据与统计

可用简体中文、繁體中文、English、日本語、한국어、Español、Français、Deutsch、Português、Русский 和 العربية 切换主要界面。浏览器记住语言选择。清除站点数据或移动本地页面可能导致本机记录不可用。

右上角的使用统计默认关闭。开启后按 UTC 日累计打开、主要操作和业务导出次数，下次读取时只保留最近 30 个 UTC 日。导出的统计 JSON 只含产品、格式版本、三项累计值。无设备标识和后台上报。停用统计会删除计数，保留独立的业务数据。

## Build · 构建

Run `python build.py` with Python 3.10+ to rebuild the standalone index.html from the sources. Edit ui.js, common.js, style.css or locale.txt before rebuilding.
The solver runs during build. Use one matching set of parts from the [print folder](print/) per design.

## License · 许可

[MIT](LICENSE) · v1.0.0-rc.1 · Pre-release / 发布候选版
