# 一起跨年吗？

[打开跨年邀请函](https://wansu447.github.io/meet-2027/)

一封写给 2026 年最后一个夜晚的中文邀请函。点一下天空可以放烟花，右上角的音符可以开启或暂停八音盒。

- 选「好呀，一起！」可以保存双人纪念票，也可以复制回信。需要手动把文字发给邀请人。
- 选「再想想」可以先看一场烟花，随时返回。
- 以北京时间 2027 年 1 月 1 日零点为界。跨年后自动变成一张新年贺卡。
- 页面是纯静态的，站点代码不上传选择、姓名或联系方式。所有网页素材都在本站。

## 文件

直接用静态服务器打开根目录即可，无需编译。GitHub Pages 从 main 分支根目录发布。

- `index.html` 和 `yes_page.html` 分别对应邀约与答应后的页面。
- `script.js` 管理邀请、倒计时和回复。`evening.js` 控制飘雪、烟花和音乐。
- `styles.css` 与 `yes_style.css` 管理手机、电脑和弹窗的样式。
- `assets` 内含两幅雪夜插画、纪念票、贺卡、分享图、字体和八音盒曲《雪夜倒数》。

## 来源和许可

基于 [ivysone 的 Will-you-be-my-Valentine-](https://github.com/ivysone/Will-you-be-my-Valentine-/tree/bda86be213a8ff16938655e539cee0e4d6ce8917) 修改，沿用双选项、两个页面和响应按钮的结构。改写了中文场景、视觉和交互，移除了远程版本检查、外链 GIF 以及不断放大的按钮。原作版权归 ivysone，代码按 [MIT 许可证](LICENSE) 分发。

字体以站内精简字形版本提供，均已更名，保留 SIL OFL 1.1 许可。

- SnowLetter 源自[猫啃什锦黑](https://github.com/maoken-fonts/MaokenAssortedSans)，见 [OFL.txt](assets/OFL.txt)。
- SnowRound 源自[猫啃网糖圆体](https://github.com/NightFurySL2001/TangYuan-font)，见 [OFL-round.txt](assets/OFL-round.txt)。

雪夜插画由 OpenAI 图像生成工具为本页生成。纪念票和贺卡采用这些插画重新排版，背景音乐为本页编写的十六小节小圆舞曲。
