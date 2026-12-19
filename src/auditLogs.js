const { query } = require("./db");

function asIso(value) {
  if (!value) return new Date().toISOString();
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? new Date().toISOString() : value.toISOString();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}

function publicLog(row) {
  return {
    id: Number(row.id),
    entityType: row.entity_type || "",
    entityId: Number(row.entity_id),
    action: row.action || "update",
    actorUserId: row.actor_user_id || "",
    actorName: row.actor_name || "",
    actorRole: row.actor_role || "",
    inputerUserId: row.inputer_user_id || "",
    inputerName: row.inputer_name || "",
    summary: row.summary || "",
    at: asIso(row.created_at)
  };
}

async function record({ entityType, entityId, action, actorUserId, actorName, actorRole, inputerUserId, inputerName, summary }) {
  if (!entityType || !entityId) return;
  try {
    await query(
      "INSERT INTO data_audit_logs " +
        "(entity_type, entity_id, action, actor_user_id, actor_name, actor_role, inputer_user_id, inputer_name, summary) " +
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [
        entityType,
        Number(entityId),
        action === "create" ? "create" : "update",
        actorUserId ? String(actorUserId).trim() : null,
        String(actorName || "").slice(0, 160),
        String(actorRole || "").slice(0, 60),
        inputerUserId ? String(inputerUserId).trim() : null,
        String(inputerName || "").slice(0, 160),
        String(summary || "").slice(0, 255)
      ]
    );
  } catch (_) {
    /* keep write resilient if table missing during partial bootstrap */
  }
}

async function logsFor(entityType, ids) {
  const map = new Map();
  if (!entityType || !Array.isArray(ids) || !ids.length) return map;
  try {
    const rows = await query(
      "SELECT id, entity_type, entity_id, action, actor_user_id, actor_name, actor_role, " +
        "inputer_user_id, inputer_name, summary, created_at " +
        "FROM data_audit_logs " +
        "WHERE entity_type = ? AND entity_id IN (?) " +
        "ORDER BY created_at DESC, id DESC",
      [entityType, ids]
    );
    for (const row of rows) {
      const id = Number(row.entity_id);
      if (!map.has(id)) map.set(id, []);
      map.get(id).push(publicLog(row));
    }
  } catch (_) {
    return map;
  }
  return map;
}

module.exports = { record, logsFor };
