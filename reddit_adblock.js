/**
 * Reddit 去广告脚本（Shadowrocket 适用）
 * 匹配：^https?:\/\/gql(-fed)?\.reddit\.com(\/|$)
 */
(() => {
  // 可选开关：设为 true 可同时关闭 NSFW 遮挡/提示
  const UNBLOCK_NSFW = false;

  const body =
    typeof $response !== "undefined" && typeof $response.body === "string"
      ? $response.body
      : "";

  if (!body) {
    $done({});
    return;
  }

  // 快速预检：不包含广告关键字时直接透传，减少 JSON 解析开销
  const mayHaveAds =
    body.includes("AdPost") ||
    body.includes("AdMetadataCell") ||
    body.includes("adPayload") ||
    body.includes("isAdPost") ||
    body.includes("commentsPageAds");
  const mayHaveNsfw = UNBLOCK_NSFW && body.includes("isNsfw");

  if (!mayHaveAds && !mayHaveNsfw) {
    $done({});
    return;
  }

  let data;
  try {
    data = JSON.parse(body);
  } catch (e) {
    $done({});
    return;
  }

  let modified = false;

  const isPlainObject = (v) =>
    v !== null && typeof v === "object" && !Array.isArray(v);

  const isAdNode = (node) => {
    if (!isPlainObject(node)) return false;
    if (node.__typename === "AdPost") return true;
    if (node.isAdPost === true) return true;
    if (isPlainObject(node.adPayload)) return true;
    if (Array.isArray(node.cells)) {
      return node.cells.some(
        (cell) =>
          isPlainObject(cell) &&
          (cell.__typename === "AdMetadataCell" || cell.isAdPost === true)
      );
    }
    return false;
  };

  const isAdItem = (item) => {
    if (!isPlainObject(item)) return false;
    if (isAdNode(item)) return true;
    if (isPlainObject(item.node) && isAdNode(item.node)) return true;
    return false;
  };

  const clean = (val) => {
    if (Array.isArray(val)) {
      const next = [];
      for (let i = 0; i < val.length; i++) {
        const item = val[i];
        if (isAdItem(item)) {
          modified = true;
          continue;
        }
        next.push(clean(item));
      }
      return next;
    }

    if (isPlainObject(val)) {
      if (UNBLOCK_NSFW) {
        if (val.isNsfw === true) {
          val.isNsfw = false;
          modified = true;
        }
        if (val.isNsfwMediaBlocked === true) {
          val.isNsfwMediaBlocked = false;
          modified = true;
        }
        if (val.isNsfwContentShown === false) {
          val.isNsfwContentShown = true;
          modified = true;
        }
      }

      if (Array.isArray(val.commentsPageAds) && val.commentsPageAds.length > 0) {
        val.commentsPageAds = [];
        modified = true;
      }

      const keys = Object.keys(val);
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        const child = val[k];
        if (k === "commentsPageAds" && Array.isArray(child)) continue;
        if (isPlainObject(child) && child.__typename === "AdPost") {
          delete val[k];
          modified = true;
          continue;
        }
        val[k] = clean(child);
      }
    }

    return val;
  };

  const result = clean(data);
  if (!modified) {
    $done({});
    return;
  }

  $done({ body: JSON.stringify(result) });
})();
