'use strict';
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');

const GROUP_THREAD = 'group:all';
const CHAT_MEDIA_NAME = /^[a-f0-9]{32}\.(jpg|jpeg|png|webp|gif|heic|mp4|mov|webm|m4v|3gp|m4a|mp3|ogg|wav)$/;

const MAX_BYTES = {
  image: 15 * 1024 * 1024,
  video: 75 * 1024 * 1024,
  audio: 25 * 1024 * 1024
};

const MIME_TO_INFO = {
  'image/jpeg': { type: 'image', ext: 'jpg', mime: 'image/jpeg' },
  'image/jpg': { type: 'image', ext: 'jpg', mime: 'image/jpeg' },
  'image/png': { type: 'image', ext: 'png', mime: 'image/png' },
  'image/webp': { type: 'image', ext: 'webp', mime: 'image/webp' },
  'image/gif': { type: 'image', ext: 'gif', mime: 'image/gif' },
  'image/heic': { type: 'image', ext: 'heic', mime: 'image/heic' },
  'image/heif': { type: 'image', ext: 'heic', mime: 'image/heic' },
  'video/mp4': { type: 'video', ext: 'mp4', mime: 'video/mp4' },
  'video/quicktime': { type: 'video', ext: 'mov', mime: 'video/quicktime' },
  'video/webm': { type: 'video', ext: 'webm', mime: 'video/webm' },
  'video/x-m4v': { type: 'video', ext: 'm4v', mime: 'video/mp4' },
  'video/3gpp': { type: 'video', ext: '3gp', mime: 'video/3gpp' },
  'audio/mp4': { type: 'audio', ext: 'm4a', mime: 'audio/mp4' },
  'audio/x-m4a': { type: 'audio', ext: 'm4a', mime: 'audio/mp4' },
  'audio/aac': { type: 'audio', ext: 'm4a', mime: 'audio/mp4' },
  'audio/webm': { type: 'audio', ext: 'webm', mime: 'audio/webm' },
  'audio/ogg': { type: 'audio', ext: 'ogg', mime: 'audio/ogg' },
  'audio/mpeg': { type: 'audio', ext: 'mp3', mime: 'audio/mpeg' },
  'audio/wav': { type: 'audio', ext: 'wav', mime: 'audio/wav' },
  'audio/x-wav': { type: 'audio', ext: 'wav', mime: 'audio/wav' }
};

const EXT_TO_MIME = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', heic: 'image/heic',
  mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm', m4v: 'video/mp4', '3gp': 'video/3gpp',
  m4a: 'audio/mp4', mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav'
};

function dmThreadKey(idA, idB) {
  const a = Math.min(Number(idA), Number(idB));
  const b = Math.max(Number(idA), Number(idB));
  return `dm:${a}:${b}`;
}

module.exports = function registerChat({ app, db, auth, str, bad, HttpError, DATA_DIR, webpush }) {
  const CHAT_DIR = path.join(DATA_DIR, 'chat');
  fs.mkdirSync(CHAT_DIR, { recursive: true });

  function validateThreadAccess(userId, threadKey) {
    if (typeof threadKey !== 'string' || !threadKey) throw bad('Missing chat thread.');
    if (threadKey === GROUP_THREAD) return { kind: 'group', threadKey: GROUP_THREAD };
    const m = /^dm:(\d+):(\d+)$/.exec(threadKey);
    if (!m) throw bad('Invalid chat thread.');
    const a = Number(m[1]), b = Number(m[2]);
    if (!a || !b || a >= b) throw bad('Invalid chat thread.');
    if (userId !== a && userId !== b) throw new HttpError(403, 'You do not have access to this chat.');
    const otherId = userId === a ? b : a;
    const other = db.prepare('SELECT id, username, name, role, disabled FROM users WHERE id = ?').get(otherId);
    if (!other) throw new HttpError(404, 'That person was not found.');
    return { kind: 'dm', threadKey, other };
  }

  function msgOut(r) {
    if (!r) return null;
    return {
      id: r.id,
      threadKey: r.thread_key,
      senderId: r.sender_id,
      senderName: r.sender_name,
      body: r.body || '',
      mediaType: r.media_type || '',
      mediaPath: r.media_path || '',
      mediaUrl: r.media_path ? 'api/chat/media/' + encodeURIComponent(r.media_path) : '',
      mediaMime: r.media_mime || '',
      mediaDurationSec: r.media_duration_sec != null ? Number(r.media_duration_sec) : null,
      createdAt: r.created_at
    };
  }

  function chatUnreadCount(userId) {
    const uid = Number(userId);
    if (!uid) return 0;
    const p1 = `dm:${uid}:%`;
    const p2 = `dm:%:${uid}`;
    const row = db.prepare(`
      SELECT COUNT(*) AS c
      FROM chat_messages m
      LEFT JOIN chat_reads r ON r.user_id = ? AND r.thread_key = m.thread_key
      WHERE m.sender_id != ?
        AND (m.thread_key = 'group:all' OR m.thread_key LIKE ? OR m.thread_key LIKE ?)
        AND m.id > COALESCE(r.last_read_message_id, 0)
    `).get(uid, uid, p1, p2);
    return row ? row.c : 0;
  }

  function threadUnreadCount(userId, threadKey) {
    const row = db.prepare(`
      SELECT COUNT(*) AS c
      FROM chat_messages m
      LEFT JOIN chat_reads r ON r.user_id = ? AND r.thread_key = m.thread_key
      WHERE m.thread_key = ?
        AND m.sender_id != ?
        AND m.id > COALESCE(r.last_read_message_id, 0)
    `).get(userId, threadKey, userId);
    return row ? row.c : 0;
  }

  function markThreadRead(userId, threadKey, upToId) {
    let targetId = Number(upToId);
    if (!Number.isFinite(targetId) || targetId <= 0) {
      const mx = db.prepare('SELECT COALESCE(MAX(id), 0) AS m FROM chat_messages WHERE thread_key = ?').get(threadKey);
      targetId = mx ? mx.m : 0;
    }
    if (targetId <= 0) return;
    const ts = new Date().toISOString();
    db.prepare(`
      INSERT INTO chat_reads (user_id, thread_key, last_read_message_id, updated_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(user_id, thread_key) DO UPDATE SET
        last_read_message_id = MAX(chat_reads.last_read_message_id, excluded.last_read_message_id),
        updated_at = excluded.updated_at
    `).run(userId, threadKey, targetId, ts);
  }

  function previewText(msg) {
    const mediaTag = msg.media_type === 'image' ? '📷 Photo'
      : msg.media_type === 'video' ? '🎥 Video'
      : msg.media_type === 'audio' ? '🎤 Voice message'
      : '';
    if (mediaTag && msg.body) return `${mediaTag}: ${msg.body}`.slice(0, 180);
    return (mediaTag || msg.body || 'New message').slice(0, 180);
  }

  async function pushChatMessage(msgRow, access) {
    if (!webpush) return;
    const isGroup = access.kind === 'group';
    const subs = isGroup
      ? db.prepare(`SELECT s.*, u.id AS uid FROM push_subscriptions s JOIN users u ON u.id = s.user_id WHERE u.disabled = 0 AND u.id != ?`).all(msgRow.sender_id)
      : db.prepare(`SELECT s.*, u.id AS uid FROM push_subscriptions s JOIN users u ON u.id = s.user_id WHERE u.disabled = 0 AND u.id = ?`).all(access.other.id);
    if (!subs.length) return;
    const title = isGroup ? `${msgRow.sender_name} · Everyone` : msgRow.sender_name;
    const body = previewText(msgRow);
    const url = '#/chat/' + encodeURIComponent(msgRow.thread_key);
    await Promise.all(subs.map(async s => {
      try {
        const payload = JSON.stringify({ title, body, url, tag: 'chat-' + msgRow.thread_key });
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 12 * 3600, urgency: 'normal' });
      } catch (err) {
        if (err && (err.statusCode === 404 || err.statusCode === 410)) {
          db.prepare('DELETE FROM push_subscriptions WHERE endpoint = ?').run(s.endpoint);
        }
      }
    }));
  }

  // GET /api/chat/unread
  app.get('/api/chat/unread', auth, (req, res) => {
    res.json({ unread: chatUnreadCount(req.user.id) });
  });

  // GET /api/chat/threads
  app.get('/api/chat/threads', auth, (req, res) => {
    const uid = req.user.id;
    const activeUsers = db.prepare('SELECT id, username, name, role FROM users WHERE disabled = 0 ORDER BY name COLLATE NOCASE').all();
    const lastMsgStmt = db.prepare('SELECT * FROM chat_messages WHERE thread_key = ? ORDER BY id DESC LIMIT 1');

    const groupLast = msgOut(lastMsgStmt.get(GROUP_THREAD));
    const groupUnread = threadUnreadCount(uid, GROUP_THREAD);
    const group = {
      threadKey: GROUP_THREAD,
      title: 'Everyone',
      subtitle: 'Company Group Chat',
      memberCount: activeUsers.length,
      lastMessage: groupLast,
      unread: groupUnread
    };

    const dms = activeUsers
      .filter(u => u.id !== uid)
      .map(u => {
        const tk = dmThreadKey(uid, u.id);
        return {
          userId: u.id,
          name: u.name,
          username: u.username,
          role: u.role,
          threadKey: tk,
          lastMessage: msgOut(lastMsgStmt.get(tk)),
          unread: threadUnreadCount(uid, tk)
        };
      })
      .sort((a, b) => {
        if ((b.unread > 0) !== (a.unread > 0)) return b.unread > 0 ? 1 : -1;
        const aId = a.lastMessage ? a.lastMessage.id : 0;
        const bId = b.lastMessage ? b.lastMessage.id : 0;
        if (bId !== aId) return bId - aId;
        return a.name.localeCompare(b.name);
      });

    res.json({
      group,
      dms,
      totalUnread: chatUnreadCount(uid)
    });
  });

  // GET /api/chat/messages?thread=...&afterId=...&limit=...
  app.get('/api/chat/messages', auth, (req, res) => {
    const threadKey = String(req.query.thread || '');
    const access = validateThreadAccess(req.user.id, threadKey);
    const afterId = Number(req.query.afterId) || 0;
    const limit = Math.min(Math.max(Number(req.query.limit) || 80, 1), 200);

    let rows;
    if (afterId > 0) {
      rows = db.prepare('SELECT * FROM chat_messages WHERE thread_key = ? AND id > ? ORDER BY id ASC LIMIT ?').all(threadKey, afterId, limit);
    } else {
      rows = db.prepare('SELECT * FROM (SELECT * FROM chat_messages WHERE thread_key = ? ORDER BY id DESC LIMIT ?) ORDER BY id ASC').all(threadKey, limit);
    }

    if (req.query.markRead === '1' && rows.length) {
      markThreadRead(req.user.id, threadKey, rows[rows.length - 1].id);
    }

    let threadInfo;
    if (access.kind === 'group') {
      const cnt = db.prepare('SELECT COUNT(*) AS c FROM users WHERE disabled = 0').get().c;
      threadInfo = { kind: 'group', threadKey: GROUP_THREAD, title: 'Everyone', subtitle: `Company Group Chat · ${cnt} ${cnt === 1 ? 'person' : 'people'}`, memberCount: cnt };
    } else {
      threadInfo = { kind: 'dm', threadKey, title: access.other.name, subtitle: access.other.role === 'admin' ? 'Admin' : 'Crew', otherUserId: access.other.id };
    }

    res.json({
      thread: threadInfo,
      messages: rows.map(msgOut),
      unread: chatUnreadCount(req.user.id)
    });
  });

  // POST /api/chat/read
  app.post('/api/chat/read', auth, (req, res) => {
    const threadKey = String((req.body && req.body.threadKey) || '');
    validateThreadAccess(req.user.id, threadKey);
    markThreadRead(req.user.id, threadKey, req.body && req.body.lastReadMessageId);
    res.json({ ok: true, unread: chatUnreadCount(req.user.id) });
  });

  // POST /api/chat/upload (raw binary stream to DATA_DIR/chat)
  app.post('/api/chat/upload', auth, (req, res, next) => {
    const rawCt = String(req.get('content-type') || '').split(';')[0].trim().toLowerCase();
    const kindHint = String(req.get('x-media-kind') || '').trim().toLowerCase();
    let info = MIME_TO_INFO[rawCt] || null;
    if (!info && kindHint === 'audio' && rawCt === 'video/webm') info = { type: 'audio', ext: 'webm', mime: 'audio/webm' };
    if (!info && kindHint === 'audio' && rawCt === 'video/mp4') info = { type: 'audio', ext: 'm4a', mime: 'audio/mp4' };
    if (!info && rawCt.startsWith('image/')) info = { type: 'image', ext: 'jpg', mime: rawCt };
    if (!info && rawCt.startsWith('video/')) info = { type: 'video', ext: 'mp4', mime: rawCt };
    if (!info && rawCt.startsWith('audio/')) info = { type: 'audio', ext: 'm4a', mime: rawCt };
    if (!info) return res.status(400).json({ error: 'Unsupported file type. Send a photo, video, or voice message.' });

    const mediaType = (kindHint === 'audio' && info.type === 'video' && (info.ext === 'webm' || info.ext === 'mp4')) ? 'audio' : info.type;
    const maxBytes = MAX_BYTES[mediaType] || MAX_BYTES.image;
    const filename = crypto.randomBytes(16).toString('hex') + '.' + info.ext;
    const tmpPath = path.join(CHAT_DIR, filename + '.tmp');
    const finalPath = path.join(CHAT_DIR, filename);

    let received = 0;
    let failed = false;
    const ws = fs.createWriteStream(tmpPath);

    function abort(status, msg) {
      if (failed) return;
      failed = true;
      ws.destroy();
      fs.rm(tmpPath, { force: true }, () => {});
      if (!res.headersSent) res.status(status).json({ error: msg });
    }

    req.on('data', chunk => {
      if (failed) return;
      received += chunk.length;
      if (received > maxBytes) {
        const mb = Math.round(maxBytes / (1024 * 1024));
        req.pause();
        abort(413, `File is too large (max ${mb} MB).`);
        return;
      }
      if (!ws.write(chunk)) {
        req.pause();
        ws.once('drain', () => { if (!failed) req.resume(); });
      }
    });

    req.on('end', () => {
      if (failed) return;
      ws.end();
    });

    req.on('aborted', () => abort(400, 'Upload cancelled.'));
    req.on('error', () => abort(400, 'Upload failed.'));
    ws.on('error', err => {
      if (!failed) {
        failed = true;
        fs.rm(tmpPath, { force: true }, () => {});
        next(err);
      }
    });

    ws.on('finish', () => {
      if (failed) return;
      if (received === 0) {
        fs.rm(tmpPath, { force: true }, () => {});
        return res.status(400).json({ error: 'File is empty.' });
      }
      fs.rename(tmpPath, finalPath, err => {
        if (err) {
          fs.rm(tmpPath, { force: true }, () => {});
          return next(err);
        }
        res.status(201).json({
          mediaPath: filename,
          mediaType,
          mediaMime: mediaType === 'audio' && info.mime === 'video/webm' ? 'audio/webm' : info.mime,
          mediaUrl: 'api/chat/media/' + encodeURIComponent(filename),
          size: received
        });
      });
    });
  });

  // POST /api/chat/messages
  app.post('/api/chat/messages', auth, (req, res) => {
    const threadKey = String((req.body && req.body.threadKey) || '');
    const access = validateThreadAccess(req.user.id, threadKey);
    const body = str(req.body && req.body.body, { max: 4000, label: 'Message' });

    let mediaType = '';
    let mediaPath = '';
    let mediaMime = '';
    let mediaDurationSec = null;

    if (req.body && req.body.mediaPath) {
      const mp = String(req.body.mediaPath).trim();
      if (!CHAT_MEDIA_NAME.test(mp)) throw bad('Invalid media file.');
      if (!fs.existsSync(path.join(CHAT_DIR, mp))) throw bad('Uploaded media file was not found.');
      const mt = String(req.body.mediaType || '').trim();
      if (!['image', 'video', 'audio'].includes(mt)) throw bad('Invalid media type.');
      mediaPath = mp;
      mediaType = mt;
      const ext = mp.split('.').pop().toLowerCase();
      mediaMime = str(req.body.mediaMime, { max: 80 }) || EXT_TO_MIME[ext] || 'application/octet-stream';
      if (req.body.mediaDurationSec != null && req.body.mediaDurationSec !== '') {
        const d = Math.round(Number(req.body.mediaDurationSec));
        if (Number.isFinite(d) && d >= 0 && d <= 36000) mediaDurationSec = d;
      }
    }

    if (!body && !mediaPath) throw bad('Type a message or attach a photo, video, or voice message.');

    const createdAt = new Date().toISOString();
    const info = db.prepare(`
      INSERT INTO chat_messages (thread_key, sender_id, sender_name, body, media_type, media_path, media_mime, media_duration_sec, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(threadKey, req.user.id, req.user.name, body, mediaType, mediaPath, mediaMime, mediaDurationSec, createdAt);

    const row = db.prepare('SELECT * FROM chat_messages WHERE id = ?').get(info.lastInsertRowid);
    markThreadRead(req.user.id, threadKey, row.id);

    // Fire-and-forget Web Push (never blocks sending)
    pushChatMessage(row, access).catch(() => {});

    res.status(201).json({ message: msgOut(row), unread: chatUnreadCount(req.user.id) });
  });

  // GET /api/chat/media/:filename (authenticated + thread access check + HTTP Range 206 streaming)
  app.get('/api/chat/media/:filename', (req, res) => {
    if (!req.user) return res.status(401).end();
    const name = String(req.params.filename || '');
    if (!CHAT_MEDIA_NAME.test(name)) return res.status(404).end();

    const msg = db.prepare('SELECT thread_key, media_mime FROM chat_messages WHERE media_path = ? LIMIT 1').get(name);
    if (!msg) return res.status(404).end();
    try {
      validateThreadAccess(req.user.id, msg.thread_key);
    } catch (e) {
      return res.status(e.status || 403).end();
    }

    const filePath = path.join(CHAT_DIR, name);
    fs.stat(filePath, (err, stat) => {
      if (err || !stat || !stat.isFile()) return res.status(404).end();
      const total = stat.size;
      const ext = name.split('.').pop().toLowerCase();
      const contentType = msg.media_mime || EXT_TO_MIME[ext] || 'application/octet-stream';
      const rangeHeader = req.headers.range;

      res.setHeader('Content-Type', contentType);
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Cache-Control', 'private, max-age=31536000, immutable');

      if (rangeHeader) {
        const m = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
        if (!m) {
          res.setHeader('Content-Range', `bytes */${total}`);
          return res.status(416).end();
        }
        let start, end;
        if (m[1] === '' && m[2] !== '') {
          const suffix = Number(m[2]);
          start = Math.max(0, total - suffix);
          end = total - 1;
        } else {
          start = Number(m[1]);
          end = m[2] !== '' ? Number(m[2]) : total - 1;
        }
        if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= total || end < start) {
          res.setHeader('Content-Range', `bytes */${total}`);
          return res.status(416).end();
        }
        if (end >= total) end = total - 1;
        res.status(206);
        res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
        res.setHeader('Content-Length', String(end - start + 1));
        const stream = fs.createReadStream(filePath, { start, end });
        stream.on('error', () => { if (!res.headersSent) res.status(500).end(); else res.end(); });
        stream.pipe(res);
      } else {
        res.status(200);
        res.setHeader('Content-Length', String(total));
        const stream = fs.createReadStream(filePath);
        stream.on('error', () => { if (!res.headersSent) res.status(500).end(); else res.end(); });
        stream.pipe(res);
      }
    });
  });

  return { chatUnreadCount };
};
