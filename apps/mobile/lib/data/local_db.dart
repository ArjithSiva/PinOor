import 'dart:convert';
import 'package:path/path.dart' as p;
import 'package:sqflite/sqflite.dart';
import 'models.dart';

/// SQLite local cache (`server_pins`) + offline report queue (`outbox`).
class LocalDb {
  static const String _dbName = 'pinoor_mobile.db';
  static const int _dbVersion = 1;
  Database? _db;

  Future<Database> get database async {
    if (_db != null && _db!.isOpen) return _db!;
    final dir = await getDatabasesPath();
    final dbPath = p.join(dir, _dbName);
    _db = await openDatabase(
      dbPath,
      version: _dbVersion,
      onCreate: (db, version) async {
        await db.execute('''
          CREATE TABLE server_pins (
            id TEXT PRIMARY KEY,
            payload TEXT NOT NULL,
            updatedAt TEXT NOT NULL
          )
        ''');
        await db.execute('''
          CREATE TABLE outbox (
            clientRequestId TEXT PRIMARY KEY,
            deleteToken TEXT NOT NULL,
            title TEXT NOT NULL,
            category TEXT NOT NULL,
            description TEXT NOT NULL,
            lat REAL NOT NULL,
            lng REAL NOT NULL,
            accuracyMeters REAL,
            locationUnverified INTEGER NOT NULL DEFAULT 0,
            localPhotoPath TEXT,
            status TEXT NOT NULL DEFAULT 'pending',
            attempts INTEGER NOT NULL DEFAULT 0,
            lastError TEXT,
            createdAt TEXT NOT NULL
          )
        ''');
      },
    );
    return _db!;
  }

  Future<void> cacheServerPins(List<Complaint> pins) async {
    final db = await database;
    final batch = db.batch();
    batch.delete('server_pins');
    final now = DateTime.now().toIso8601String();
    for (final pin in pins) {
      batch.insert('server_pins', {
        'id': pin.id,
        'payload': jsonEncode(pin.toJson()),
        'updatedAt': now,
      });
    }
    await batch.commit(noResult: true);
  }

  Future<List<Complaint>> getCachedServerPins() async {
    final db = await database;
    final rows = await db.query('server_pins');
    return rows.map((row) {
      final decoded = jsonDecode(row['payload'] as String) as Map<String, dynamic>;
      return Complaint.fromJson(decoded);
    }).toList();
  }

  Future<void> removeCachedServerPin(String id) async {
    final db = await database;
    await db.delete('server_pins', where: 'id = ?', whereArgs: [id]);
  }

  Future<void> upsertOutboxEntry(OutboxEntry entry) async {
    final db = await database;
    await db.insert(
      'outbox',
      entry.toMap(),
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
  }

  Future<List<OutboxEntry>> listOutboxEntries() async {
    final db = await database;
    final rows = await db.query('outbox', orderBy: 'createdAt DESC');
    return rows.map(OutboxEntry.fromMap).toList();
  }

  Future<void> deleteOutboxEntry(String clientRequestId) async {
    final db = await database;
    await db.delete(
      'outbox',
      where: 'clientRequestId = ?',
      whereArgs: [clientRequestId],
    );
  }
}
