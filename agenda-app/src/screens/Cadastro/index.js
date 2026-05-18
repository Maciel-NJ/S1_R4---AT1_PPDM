import { useState, useEffect, useCallback } from "react";
import {View, Text, TextInput, TouchableOpacity, StyleSheet, Alert} from 'react-native'
import { saveContact, updateContact, listContacts, validarContatoExistente, validarTelefoneExistente } from '../../database/Database'

export default function Cadastro({navigation, route}) {
    const contato = route.params?.contato ?? null;

    const [nome, setNome] = useState('');
    const [telefone, setTelefone] = useState('');

    useEffect(() => {
        if (contato) {
            setNome(contato.nome ?? '');
            setTelefone(contato.telefone ?? '');
        } else {
            setNome('');
            setTelefone('');
        }
    }, [contato]);

    const salvar = async () => {
        const nomeLimpo = nome.trim();
        const telefoneLimpo = telefone.trim();

        //De acordo com a atividade na Validação o nome deve possuir no mínimo 3 caracteres, enquanto o número deve aceitar apenas dígitos numéricos e conter pelo menos 9 dígitos
        //não deve ser permitido usuários com o mesmo nome.

        //Verifica se os campos estão preenchidos, removendo espaços em branco para validar apenas os caracteres
        if (!nomeLimpo || !telefoneLimpo) {
            Alert.alert('Validacao', 'Informe nome e telefone.');
            return;
        }

        //Verifica o nome, removendo espaços em branco para validar apenas os caracteres
        if (nomeLimpo.length < 3) {
            Alert.alert('Validacao', 'O nome deve possuir no mínimo 3 caracteres.');
            return;
        }

        //Verifica o número de telefone, removendo caracteres não numéricos para validar apenas os dígitos
        if (!/^\d{9,}$/.test(telefoneLimpo)) {
            Alert.alert('Validacao', 'O telefone deve conter pelo menos 9 dígitos numéricos.');
            return;
        }

        //Verifica apenas se já existe um contato com o mesmo nome.
            if (contato?.id) {
                const contatosExistentes = await listContacts();
                const nomeExistente = contatosExistentes.some(con => con.nome === nomeLimpo && con.id !== contato.id);   // Permite atualizar o contato atual, mas verifica se o nome já existe em outros contatos 
                if (nomeExistente) {
                    Alert.alert('Validacao', 'Já existe um contato com este nome.');
                    return;
                }
            } else {
                const contatosExistentes = await listContacts();
                const nomeExistente = contatosExistentes.some(con => con.nome === nomeLimpo); // Verifica se o nome já existe em qualquer contato, pois é um novo cadastro
                if (nomeExistente) {
                    Alert.alert('Validacao', 'Já existe um contato com este nome.');
                    return;
                }
            } 

            //verifica através da função criada no Database.js se já existe um contato com o mesmo telefone, retornando true ou false, e impedindo a criação de contatos duplicados.
            const telefoneExistente = await validarTelefoneExistente(telefoneLimpo);
            
            if (telefoneExistente) {
                Alert.alert('Validacao', 'Já existe um contato com este telefone.');
                return;
            }

            
            //verifica através da função criada no Database.js se já existe um contato com o mesmo nome, retornando true ou false, e impedindo a criação de contatos duplicados.
            // const nomeExistente = await validarContatoExistente(nomeLimpo);
            // if (nomeExistente) {
            //     Alert.alert('Validacao', 'Já existe um contato com este nome.');
            //     return;
            // }


        

        const acao = contato?.id ?
        updateContact(contato.id, nomeLimpo, telefoneLimpo, telefoneExistente) :
        saveContact(nomeLimpo, telefoneLimpo, telefoneExistente);

        acao
        .then(() => navigation.goBack())
        .catch((error) => {
            console.warn('Erro ao salvar contato', error);
            Alert.alert('Erro', 'Nao foi possivel salvar o contato.');
        });
    };

    
    return (
        <View style={styles.container}>
        <Text style={styles.label}>Nome</Text>
        <TextInput
            style={styles.input}
            value={nome}
            onChangeText={setNome}
            placeholder="Digite o nome"
        />

        <Text style={styles.label}>Telefone</Text>
        <TextInput
            style={styles.input}
            value={telefone}
            onChangeText={setTelefone}
            placeholder="Digite o telefone"
            keyboardType="phone-pad"
        />

        <TouchableOpacity style={styles.botao} onPress={salvar}>
            <Text style={styles.botaoTexto}>{contato?.id ? 'Atualizar' : 'Salvar'}</Text>
        </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    marginBottom: 16,
    backgroundColor: '#f9fafb',
  },
  botao: {
    backgroundColor: '#10b981',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  botaoTexto: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
});

