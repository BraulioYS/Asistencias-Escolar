import bcrypt from 'bcryptjs';

const saltRounds = 10;

const hashPassword = async (password) => {
    const hash = await bcrypt.hash(password, saltRounds);
    return hash;
};

const main = async () => {
    console.log('--- Hashes de Contraseñas ---');
    console.log(`Hash para admin123: ${await hashPassword('admin123')}`);
    console.log(`Hash para teacher123: ${await hashPassword('teacher123')}`);
    console.log(`Hash para staff123: ${await hashPassword('staff123')}`);
    console.log('------------------------------');
};

main();