const { Op } = require('sequelize');
const sequelize = require('./database');
const { User, Post, Author, Book, Student, Course, Enrollment, Order, Item } = require('./models');

async function seedData() {

  const user1 = await User.create({ name: 'Анна', email: 'anna@example.com', isActive: true });
  const user2 = await User.create({ name: 'Борис', email: 'boris@example.com', isActive: true });
  const user3 = await User.create({ name: 'Виктор', email: 'victor@example.com', isActive: false });

  await Post.create({ title: 'Первый пост Анны', publishedAt: '2023-06-15', status: 'published', authorId: user1.id });
  await Post.create({ title: 'Второй пост Анны', publishedAt: '2024-01-10', status: 'draft', authorId: user1.id });
  await Post.create({ title: 'Пост Бориса', publishedAt: '2023-03-20', status: 'published', authorId: user2.id });

  const author1 = await Author.create({ firstName: 'Лев', lastName: 'Толстой', country: 'Россия' });
  const author2 = await Author.create({ firstName: 'Фёдор', lastName: 'Достоевский', country: 'Россия' });
  const author3 = await Author.create({ firstName: 'Новый', lastName: 'Автор', country: 'США' });

  await Book.create({ title: 'Война и мир', year: 1869, genre: 'Роман', authorId: author1.id });
  await Book.create({ title: 'Анна Каренина', year: 1877, genre: 'Роман', authorId: author1.id });
  await Book.create({ title: 'Преступление и наказание', year: 1866, genre: 'Роман', authorId: author2.id });

  const student1 = await Student.create({ name: 'Иван', group: 'Группа 1' });
  const student2 = await Student.create({ name: 'Мария', group: 'Группа 2' });

  const course1 = await Course.create({ title: 'Математика', credits: 5 });
  const course2 = await Course.create({ title: 'Физика', credits: 4 });
  const course3 = await Course.create({ title: 'История', credits: 2 });

  await student1.addCourses([course1, course2]);
  await student2.addCourse(course3);

  const order1 = await Order.create({ number: 'ORD-001', status: 'paid' });
  const order2 = await Order.create({ number: 'ORD-002', status: 'new' });

  await Item.create({ productName: 'Ноутбук', quantity: 3, price: 50000, orderId: order1.id });
  await Item.create({ productName: 'Мышь', quantity: 1, price: 1500, orderId: order1.id });
  await Item.create({ productName: 'Клавиатура', quantity: 5, price: 3000, orderId: order2.id });

  console.log('✅ Тестовые данные созданы\n');
}

async function task1() {
  console.log('ЗАДАНИЕ 1: Пользователи с постами после 2023-01-01');
  const users = await User.findAll({
    include: [{
      model: Post,
      as: 'posts',
      where: { publishedAt: { [Op.gt]: '2023-01-01' } },
      required: true 
    }],
    order: [
      ['name', 'ASC'], 
      [{ model: Post, as: 'posts' }, 'publishedAt', 'DESC'] 
    ]
  });
  console.log(JSON.stringify(users, null, 2));
  console.log('\n');
}

async function task2() {
  console.log('ЗАДАНИЕ 2: Все авторы (включая без книг)');
  const authors = await Author.findAll({
    include: [{
      model: Book,
      as: 'books',
      required: false 
    }],
    order: [['lastName', 'ASC']]
  });
  console.log(JSON.stringify(authors, null, 2));
  console.log('\n');
}

async function task3() {
  console.log('ЗАДАНИЕ 3: Студенты на курсах с credits > 3');
  const students = await Student.findAll({
    include: [{
      model: Course,
      as: 'courses',
      where: { credits: { [Op.gt]: 3 } },
      required: true, 
      through: { attributes: [] }
    }],
    order: [
      ['name', 'ASC'],
      [{ model: Course, as: 'courses' }, 'title', 'ASC']
    ]
  });
  console.log(JSON.stringify(students, null, 2));
  console.log('\n');
}

async function task4() {
  console.log('ЗАДАНИЕ 4: Заказы с товарами quantity > 2');
  const orders = await Order.findAll({
    include: [{
      model: Item,
      as: 'items',
      where: { quantity: { [Op.gt]: 2 } },
      required: true
    }],
    order: [
      ['createdAt', 'DESC'],
      [{ model: Item, as: 'items' }, 'price', 'DESC']
    ]
  });
  console.log(JSON.stringify(orders, null, 2));
  console.log('\n');
}

async function task5() {
  console.log('ЗАДАНИЕ 5: Активные пользователи с опубликованными постами');
  const users = await User.findAll({
    where: { isActive: true }, 
    include: [{
      model: Post,
      as: 'posts',
      where: { status: 'published' }, 
      required: true
    }],
    order: [
      ['name', 'ASC'],
      [{ model: Post, as: 'posts' }, 'createdAt', 'DESC']
    ]
  });
  console.log(JSON.stringify(users, null, 2));
  console.log('\n');
}

async function main() {
  try {
    await sequelize.authenticate();
    console.log('✅ Подключение к БД установлено.\n');

    await sequelize.sync({ force: true });
    console.log('✅ Таблицы синхронизированы.\n');

    await seedData();

    await task1();
    await task2();
    await task3();
    await task4();
    await task5();

  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    await sequelize.close();
    console.log('🔒 Соединение закрыто.');
  }
}

main();