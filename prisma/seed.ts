import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Create tables
  const tables = [
    { table_number: "T01", capacity: 2 },
    { table_number: "T02", capacity: 4 },
    { table_number: "T03", capacity: 6 },
    { table_number: "T04", capacity: 2 },
    { table_number: "T05", capacity: 8 },
  ]

  console.log("Creating tables...")
  for (const tableData of tables) {
    await prisma.tables.upsert({
      where: { table_number: tableData.table_number },
      update: {},
      create: tableData,
    })
  }

  // Create menu items
  const menuItems = [
    {
      name: "Caesar Salad",
      description: "Fresh romaine lettuce with caesar dressing",
      price: 12.99,
      category: "Appetizer",
      stock: 50,
      is_available: true,
      ingredients: "Romaine lettuce, parmesan cheese, croutons, caesar dressing"
    },
    {
      name: "Grilled Chicken Breast",
      description: "Tender grilled chicken with herbs",
      price: 24.99,
      category: "Main Course",
      stock: 25,
      is_available: true,
      ingredients: "Chicken breast, mixed herbs, olive oil"
    },
    {
      name: "Chocolate Cake",
      description: "Rich chocolate cake with ganache",
      price: 8.99,
      category: "Dessert",
      stock: 15,
      is_available: true,
      ingredients: "Chocolate, flour, eggs, butter, sugar"
    },
    {
      name: "Fresh Orange Juice",
      description: "Freshly squeezed orange juice",
      price: 4.99,
      category: "Beverage",
      stock: 30,
      is_available: true,
      ingredients: "Fresh oranges"
    },
    {
      name: "French Fries",
      description: "Crispy golden french fries",
      price: 6.99,
      category: "Snack",
      stock: 40,
      is_available: true,
      ingredients: "Potatoes, salt, oil"
    }
  ]

  console.log("Creating menu items...")
  for (const menuItem of menuItems) {
    await prisma.menu_items.upsert({
      where: { name: menuItem.name },
      update: {},
      create: menuItem,
    })
  }

  // Create sample users
  console.log("Creating sample users...")
  await prisma.users.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      password_hash: "hashed_password_here", // In real app, use bcrypt
      role: "admin",
      full_name: "Administrator"
    },
  })

  await prisma.users.upsert({
    where: { username: "waiter1" },
    update: {},
    create: {
      username: "waiter1",
      password_hash: "waiter123", // In real app, use bcrypt
      role: "waiter",
      full_name: "Waiter One"
    },
  })

  await prisma.users.upsert({
    where: { username: "cook1" },
    update: {},
    create: {
      username: "cook1",
      password_hash: "cook123", // In real app, use bcrypt
      role: "cook",
      full_name: "Cook One"
    },
  })

  await prisma.users.upsert({
    where: { username: "cashier1" },
    update: {},
    create: {
      username: "cashier1",
      password_hash: "cashier123", // In real app, use bcrypt
      role: "cashier",
      full_name: "Cashier One"
    },
  })

  // Create a sample order
  console.log("Creating sample order...")
  const sampleOrder = await prisma.orders.create({
    data: {
      table_id: 1,
      customer_name: "John Doe",
      total_amount: 37.98,
      status: "pending",
      payment_status: "unpaid",
    },
  })

  // Create order items for the sample order
  const sampleOrderItems = [
    {
      order_id: sampleOrder.id,
      menu_item_id: 1, // Caesar Salad
      quantity: 1,
      price: 12.99,
    },
    {
      order_id: sampleOrder.id,
      menu_item_id: 2, // Grilled Chicken
      quantity: 1,
      price: 24.99,
    }
  ]

  console.log("Creating sample order items...")
  for (const orderItem of sampleOrderItems) {
    await prisma.order_items.create({
      data: orderItem,
    })
  }

  // Create a sample transaction
  console.log("Creating sample transaction...")
  await prisma.transactions.create({
    data: {
      order_id: sampleOrder.id,
      amount: 37.98,
      payment_method: "credit_card",
      receipt_number: "RCP-001",
    },
  })

  console.log("Seed data created successfully!")
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
