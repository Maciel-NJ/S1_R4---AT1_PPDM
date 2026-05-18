import * as SQLite from 'expo-sqlite';

// Criar ou abrir o banco de dados
const db = SQLite.openDatabaseSync('contatos13.db');

// Função para inicializar o banco de dados, criando a tabela se não existir.
export const initDatabase = async () => {
    db.execAsync(`
        CREATE TABLE IF NOT EXISTS contatos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            telefone TEXT NOT NULL
        );
    `);
};

// Função para salvar um novo contato.
export const saveContact = async (nome, telefone) => {
  let result = await db.runAsync('INSERT INTO contatos (nome, telefone) VALUES (?, ?);', nome, telefone);
  return result.lastInsertRowId;
};

// Função para Atualizar um contato existente.
export const updateContact = async (id, nome, telefone) => {
  let result = await db.runAsync('UPDATE contatos SET nome = ?, telefone = ? WHERE id = ?;', nome, telefone, id);
  return result.rowsAffected;
}

// Função para lsitar todos os contatos.
export const listContacts = async () => {
  let result = await db.getAllAsync('SELECT id, nome, telefone FROM contatos ORDER BY nome ASC;');
  return result;
};

// função para deletar um contato.
export const deletarContato = async (id) => {
  let result = await db.runAsync('DELETE FROM contatos WHERE id = ?;', id);
  return result.rowsAffected;
};

//função para validar um contato existente, verificando se o telefone já existe no banco de dados.
export const validarTelefoneExistente = async (telefone) => {
  let result = await db.getAllAsync('SELECT * FROM contatos WHERE telefone = ?;', telefone);
  return result.length > 0; // retornará true se existir um contato com o mesmo telefone, ou false caso contrário.
};

//função para validar um contato existente, verificando se o nome já existe no banco de dados.
//export const validarContatoExistente = async (nome) => {
//  let result = await db.getAllAsync('SELECT id FROM contatos WHERE nome = ?;', nome);
//  return result.length > 0; // retornará true se existir um contato com o mesmo nome, ou false caso contrário.
//};

