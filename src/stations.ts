// One entry per clickable station, in pipeline order.
// To add a station: name the object in Blender, export, then add an entry here.
export type Station = {
  object: string;    // object name in Blender
  label: string;     // name shown to visitors
  concept: string;   // what it stands for in a data pipeline
  status?: 'planned' | 'live'; // leave out for stations that aren't a pipeline step
  what: string;      // what happens here
  built?: string;    // how I built it, or how I plan to
  learned?: string;  // what I learned. Leave out until it's true
  code?: string;     // link to the code. Leave out until it exists
};

export const stations: Station[] = [
  {
    object: 'obj_supplier_van', label: 'Supplier van', concept: 'Batch ingestion', status: 'planned',
    what: 'Ingredients arrive in one big delivery. In a pipeline, this is a batch load: data that comes in on a schedule, not one record at a time.',
    built: 'A daily load of mock supplier data.',
  },
  {
    object: 'obj_order_window', label: 'Order window', concept: 'Incoming events', status: 'planned',
    what: 'A customer places an order. Each order is an event, and it can arrive at any moment.',
    built: 'A small Cloud Run service that checks each order and passes it on.',
  },
  {
    object: 'obj_ticket_rail', label: 'Ticket rail', concept: 'Message queue', status: 'planned',
    what: 'Orders wait here until the kitchen is ready. A queue means a sudden rush does not crash the steps behind it.',
    built: 'A Pub/Sub topic that holds each order as a message.',
  },
  {
    object: 'obj_fridge', label: 'Fridge', concept: 'Raw storage', status: 'planned',
    what: 'Everything is stored exactly as it arrived. If a later step has a mistake, it can be run again from here.',
    built: 'A raw orders table in BigQuery.',
  },
  {
    object: 'obj_prep_table', label: 'Prep table', concept: 'Cleaning', status: 'planned',
    what: 'Ingredients are washed and cut to size. Here, data types are fixed, bad records are caught and duplicates are removed.',
    built: 'Dataform models that turn raw orders into clean ones.',
  },
  {
    object: 'obj_topping_station', label: 'Topping station', concept: 'Joins and enrichment', status: 'planned',
    what: 'Toppings turn a plain base into a pizza. Here, orders are joined to the menu and prices to give them meaning.',
    built: 'Dataform models that join clean orders to menu data.',
  },
  {
    object: 'obj_oven', label: 'Oven', concept: 'Building the final tables', status: 'planned',
    what: 'The heavy work happens here. Everything prepared so far becomes the finished product.',
    built: 'Scheduled Dataform runs that build the final BigQuery tables.',
  },
  {
    object: 'obj_pass_window', label: 'Pickup window', concept: 'Serving layer', status: 'planned',
    what: 'Finished pizzas wait to be collected. In a pipeline, this is the clean, trusted data that people are allowed to use.',
    built: 'A small results file that this website reads.',
  },
  {
    object: 'obj_courier', label: 'Courier', concept: 'Delivery to users', status: 'planned',
    what: 'Data is only useful once it reaches someone. The courier takes finished results out to the people who need them.',
    built: 'Order results shown back to you on this page.',
  },
  {
    object: 'obj_clipboard', label: 'Kitchen screen', concept: 'Monitoring', status: 'planned',
    what: 'The screen shows which steps ran, which failed and what needs attention.',
    built: 'Run status, data checks and cost limits for the whole pipeline.',
  },
  {
    object: 'obj_menu_board', label: 'Menu', concept: 'About me',
    what: 'I am a BI engineer working with SQL, BigQuery, Dataform and Looker. My full CV is coming to this page soon.',
  },
  {
    object: 'obj_specials_board', label: 'Specials', concept: 'Other projects',
    what: 'My Steam and Weather data projects will be served here soon.',
  },
];
