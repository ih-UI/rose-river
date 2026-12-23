# 玫瑰星河 v0.1

独立项目。正式版 V9 的地址、上传配置和兑奖记录保持独立。

聚树时点击树顶重播，点礼盒抽取水晶球。轻点 Kitty 可打招呼。散开后点照片放大，左右滑动翻页。爱心中央可拆信。手势需要可用的相机及浏览器授权。

Windows 双击 preview.cmd 启动本地制作页。访问 http://127.0.0.1:49011/ 看示例。初次使用需 Node.js 24 和 npm 安装依赖。本机制作页生成的链接仅供这台电脑自测。要离线保存，可从制作页导出 HTML。

本目录保存制作端源码。只发布 viewer 目录，切勿将源码目录或 local-site 作为网站根目录。

## 本机试用

使用 Node.js 24，运行 npm ci 和 npm start，打开终端打印的地址。示例照片仅暂存在本机内存，重启清空，生成的 localhost 链接仅供本机调试。可导出独立 HTML。

## 独立部署

1. 在自己的 Supabase 项目运行 shared/schema.sql。使用随机生成的 32 字节十六进制字符串作为上传口令，计算这 64 个字符的 SHA-256 小写十六进制摘要。只把摘要填入 shared/index.ts 的 __OWNER_DIGEST__，把 __ORIGIN__ 替换为收礼网站的 HTTPS origin，不含路径和末尾斜线。
2. 部署 shared/index.ts 和 storage.mjs 到 river-gifts 函数。关闭网关 JWT 校验供收礼人读取密文，函数自行校验上传口令和撤回凭证。照片礼物保存 30 天。拿到完整链接的人均可阅读。
3. 设置环境变量 NOEL_API 为函数的 HTTPS 完整地址，运行 npm run build，部署 viewer。保留已有礼物所需的独立文件。
4. 在仓库外创建仅本人可读的 JSON 文件，用 NOEL_CONFIG 指向它。Windows 默认路径为 %LOCALAPPDATA%/RoseRiver01/owner.json。字段 api 为函数完整地址，viewer 为以斜线结尾的网站目录，token 为上传口令。请勿提交此文件。
5. 运行 npm run owner 或在 Windows 双击 owner.cmd。仅在本机打开制作端，生成的链接发给收礼人。退出时关闭终端。撤回凭据保存在制作浏览器中，请保留其站点数据。

浏览器测试需另外安装 Playwright 和 Edge。启动本机示例后运行 npm run test:browser。测试远程阅读端时设置 NOEL_SITE 为网站目录，NOEL_MAKER 为本机服务根地址。

## 手机制作室

配置好仓库外的 owner.json，先按上文构建收礼页，再运行 npm run mobile。脚本会在 viewer 生成加密的 studio.html。在 owner.json 同目录下生成私人入口 mobile.txt 和二维码 mobile.svg。请妥善保管，拿到其中任意一个的人就能制作并上传礼物。

把 digests.txt 中的两项摘要连同中间的英文逗号一起填入 __OWNER_DIGEST__，重新部署函数，再发布 viewer。不要上传配置目录。需要更换手机入口时，在本机另存旧 mobile.key 并移出配置目录，重新运行手机构建、更新函数摘要并重新发布。旧入口可能保存在浏览器缓存中，移除旧摘要后将无法用旧手机凭据上传。

使用制作页生成的礼物链接分享。请勿转发制作页地址。撤回操作需使用原制作浏览器。
