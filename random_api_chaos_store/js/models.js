export class User {
  constructor(email, password, name = "Websurfer") {
    this.email = email;
    this.password = password;
    this.name = name;
  }
}

export class Drop {
  constructor({ id, title, type, rarity, source, price, description, content, meta = {} }) {
    this.id = id || crypto.randomUUID();
    this.title = title;
    this.type = type;
    this.rarity = rarity;
    this.source = source;
    this.price = price;
    this.description = description;
    this.content = content;
    this.meta = meta;
    this.date = new Date().toLocaleString();
  }
}

export class CartItem {
  constructor(drop, quantity = 1) {
    this.drop = drop;
    this.quantity = quantity;
  }
}

export class Cart {
  constructor(items = []) {
    this.items = items;
  }

  add(drop) {
    this.items.unshift(new CartItem(drop, 1));
  }

  clear() {
    this.items = [];
  }

  getTotal() {
    return this.items.reduce((sum, item) => sum + Number(item.drop.price || 0), 0);
  }

  getCount() {
    return this.items.length;
  }
}
