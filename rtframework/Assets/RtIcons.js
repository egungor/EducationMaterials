// RtFramework component icons: one small line drawing per component page, put at the start of each
// card of the index page. Kept here once so that every index page that lists the components shows
// the same ones. No external resource: the drawings are SVG paths in this file.
//
// To add a component: add an entry under the name of its page (File.html -> "File") with a colour
// variable of RtDoc.css and the SVG content for a 24 x 24 box (stroked with the current colour;
// give fill="currentColor" to a part that is to be filled).
(function () {
  "use strict";
  var ICONS = {
    // Reference
    Api: ["dom", '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/>'],
    // Active Object
    ActiveObject: ["dom", '<rect x="3" y="6" width="9" height="12" rx="2"/><path d="M5.5 9.5h4M5.5 12h4M5.5 14.5h4M12 12h3"/><circle cx="18" cy="12" r="3"/><path d="M18 10.6V12l1 .8"/>'],
    ReplyTo: ["dom", '<path d="M3 8h14M13 4l4 4-4 4M21 16H7M11 12l-4 4 4 4"/>'],
    Topic: ["dom", '<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="5" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7.5 11l9.5-5M7.5 12H17M7.5 13l9.5 5"/>'],
    Logger: ["dom", '<path d="M4 6h11M4 10h8M4 14h11M4 18h6"/><path d="M17 9l4 3-4 3M13 12h8"/>'],
    FileLogAdapter: ["dom", '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 15h6M9 18h4"/>'],
    NetworkLogAdapters: ["dom", '<path d="M5 4h9v6H5z"/><path d="M7 7h5"/><circle cx="6" cy="19" r="2"/><circle cx="12" cy="19" r="2"/><circle cx="18" cy="19" r="2"/><path d="M9.5 10v3M6 17v-4h12v4M12 13v4"/>'],
    RecordSession: ["dom", '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><circle cx="12" cy="14" r="3.2"/><path d="M12 12.4V14l1.1.8"/>'],
    RecordManager: ["dom", '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/><circle cx="16" cy="18" r="1"/>'],
    HealthClient: ["dom", '<path d="M2.5 12h4l2-5 3.5 10 2.5-7 1.5 2h5.5"/><circle cx="19" cy="5.5" r="2"/>'],
    SupervisionProtocol: ["dom", '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 5v14M13 5v14M3 12h18"/><path d="M15.5 8.5h3M15.5 15.5h3"/>'],
    BuiltInTest: ["ok", '<path d="M12 3l8 3v6c0 4.5-3.4 7.6-8 9-4.6-1.4-8-4.5-8-9V6z"/><path d="M7.5 12h2l1.5-3 2 6 1.5-3h2"/>'],
    BuiltInTestGuide: ["file", '<path d="M4 4h6c1.2 0 2 .8 2 2v14c0-1.2-.8-2-2-2H4zM20 4h-6c-1.2 0-2 .8-2 2v14c0-1.2.8-2 2-2h6z"/>'],
    Configuration: ["dom", '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h7M15 17h5"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="13" cy="17" r="2"/>'],
    Watchdog: ["ok", '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M10 2.5h4M12 2.5v3M18.5 6.5L20 5"/>'],
    ResourceMonitor: ["ok", '<path d="M4 17a8.5 8.5 0 1 1 16 0"/><path d="M12 15l4-5.5"/><circle cx="12" cy="15.5" r="1.5"/><path d="M4.5 20.5h15M12 5v2M5.5 11.5l1.8.8"/>'],
    ThreadList: ["ok", '<path d="M4 5c2 0 2 2 4 2M4 12c2 0 2 2 4 2M4 19c2 0 2 2 4 2"/><path d="M11 6h9M11 13h6M11 20h3"/>'],
    Sanitizer: ["err", '<path d="M8.5 3.5h7l4.5 4.5v5M4 13V8l4.5-4.5M4 13h16"/><path d="M6 16v2.5M10 16v4.5M14 16v2.5M18 16v4.5"/>'],
    SysMode: ["dom", '<rect x="2.5" y="4" width="7" height="6" rx="2"/><rect x="14.5" y="4" width="7" height="6" rx="2"/><rect x="8.5" y="15" width="7" height="6" rx="2"/><path d="M9.5 7h5M13 5.5L14.5 7 13 8.5M18 10v2.5l-3.5 2.5M9.5 15L6 12.5V10M4.7 11.3L6 10l1.3 1.3"/>'],
    MessageCatalog: ["dom", '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h1M8 12h1M8 16h1M12 8h4M12 12h4M12 16h4"/>'],
    NetSender: ["dom", '<rect x="2" y="4" width="7" height="6" rx="1.5"/><rect x="15" y="4" width="7" height="6" rx="1.5"/><path d="M5.5 10v8h13v-8M9 7h4M11.5 5l2 2-2 2"/><circle cx="12" cy="18" r="2"/>'],
    TcpClient: ["dom", '<rect x="2" y="7" width="6" height="10" rx="2"/><rect x="16" y="3" width="6" height="18" rx="2"/><path d="M8 10h8M14 8l2 2-2 2M16 15H8M10 13l-2 2 2 2"/>'],
    IpcReceiver: ["dom", '<rect x="2" y="6" width="7" height="12" rx="2"/><rect x="15" y="6" width="7" height="12" rx="2"/><path d="M9 10h6M13 8l2 2-2 2M15 14H9M11 12l-2 2 2 2"/>'],
    // Errors and checks
    ErrorSystem: ["err", '<path d="M12 3L2.5 20h19L12 3zM12 10v4.5M12 17.4v.2"/>'],
    FaultHandler: ["err", '<path d="M13 2L5 13h6l-1 9 8-11h-6l1-9z"/>'],
    AllocGuard: ["err", '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3zM9.5 9.5l5 5M14.5 9.5l-5 5"/>'],
    // Time
    Duration: ["busy", '<path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9"/>'],
    MonotonicClock: ["busy", '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>'],
    WallTime: ["busy", '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4M12 13v3l2 1"/>'],
    WallClock: ["busy", '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'],
    // Text
    FixedString: ["info", '<path d="M6 5H3v14h3M18 5h3v14h-3M9 16l3-8 3 8M10.2 13h3.6"/>'],
    TextBuilder: ["info", '<path d="M4 7h10M4 12h8M4 17h5M13 20l1-4 5-5 3 3-5 5-4 1z"/>'],
    Parse: ["info", '<path d="M3 7h7M3 12h5M3 17h7M12 12h4M14 9.5l2.5 2.5-2.5 2.5"/><rect x="17.5" y="8" width="4" height="8" rx="1"/>'],
    FunctionRef: ["dom", '<rect x="3" y="7" width="7" height="10" rx="1.5" fill="currentColor" fill-opacity=".28"/><path d="M10 12h6M13.5 9l3 3-3 3"/><path d="M20 6c1.4 3.8 1.4 8.2 0 12M17.5 6"/>'],
    IniReader: ["info", '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 11.5h1.5M9 15h2M13 15h2M9 18h2M13 18h2"/><path d="M12.2 10.5h-.7v2h.7M14 10.5h.7v2H14"/>'],
    // Fixed-capacity data structures
    Span: ["dom", '<path d="M2 11h20v5H2zM7 11v5M12 11v5M17 11v5M7 8V6h10v2"/>'],
    StaticFlatMap: ["dom", '<path d="M3 5h6v4H3zM3 10h6v4H3zM3 15h6v4H3z" fill="currentColor" fill-opacity=".28"/><path d="M12 5h9v4h-9zM12 10h9v4h-9zM12 15h9v4h-9z"/>'],
    StaticVector: ["dom", '<path d="M3 7h10v10H3z" fill="currentColor" fill-opacity=".28" stroke="none"/><path d="M3 7h18v10H3zM8 7v10M13 7v10"/>'],
    StaticPriorityQueue: ["dom", '<path d="M12 6.5L6.5 12M12 6.5l5.5 5.5M6.5 14.5L4 18M6.5 14.5L9 18"/><circle cx="12" cy="5" r="2.5" fill="currentColor" fill-opacity=".28"/><circle cx="6.5" cy="13" r="2"/><circle cx="17.5" cy="13" r="2"/><circle cx="4" cy="19.5" r="1.6"/><circle cx="9.5" cy="19.5" r="1.6"/>'],
    StaticHashMap: ["dom", '<rect x="3" y="4" width="5" height="4" rx="1" fill="currentColor" fill-opacity=".28"/><rect x="3" y="10" width="5" height="4" rx="1"/><rect x="3" y="16" width="5" height="4" rx="1" fill="currentColor" fill-opacity=".28"/><path d="M8 6h3M16 6h1.5M8 18h3"/><circle cx="13.5" cy="6" r="2.2"/><circle cx="19.5" cy="6" r="2"/><circle cx="13.5" cy="18" r="2.2"/>'],
    Control: ["info", '<path d="M3 17h5l4-10h9"/><path d="M3 20.5h18" stroke-opacity=".5"/><path d="M3 12.5l2-2 2 3 2-5" stroke-opacity=".6"/><circle cx="12" cy="7" r="1.6" fill="currentColor" fill-opacity=".28"/>'],
    TimeStatistics: ["ok", '<circle cx="9.5" cy="11" r="6"/><path d="M9.5 11V7.8M8 2.8h3M9.5 2.8V5"/><path d="M14 20v-3M17.5 20v-7M21 20v-4.5" /><circle cx="9.5" cy="11" r="1.4" fill="currentColor" fill-opacity=".28"/>'],
    BitFlags: ["ok", '<rect x="3" y="8" width="18" height="8" rx="1.5"/><path d="M7.5 8v8M12 8v8M16.5 8v8"/><rect x="7.5" y="8" width="9" height="8" fill="currentColor" fill-opacity=".28" stroke="none"/><path d="M7.5 19.5h9" stroke-opacity=".6"/>'],
    TextBytes: ["blue", '<path d="M4 5h16M4 5v14h16V5"/><path d="M7.5 9v2M10.5 9v2M7.5 14v2M10.5 14v2M14 10h3M14 15h3"/>'],
    ScopeGuard: ["ok", '<path d="M12 3l7.5 2.8v5.4c0 4.6-3 7.9-7.5 9.8-4.5-1.9-7.5-5.2-7.5-9.8V5.8z"/><path d="M15 9.5H10.5a2.5 2.5 0 0 0 0 5H13"/><path d="M13.2 7.5l2 2-2 2"/>'],
    SafeNumber: ["ok", '<path d="M4 19h16M4 5h16" /><path d="M6 16l4-4 3 2 3.5-6.5" /><path d="M16.5 7.5V5M14.6 7h3.8" stroke-opacity=".6"/><circle cx="10" cy="12" r="1.5" fill="currentColor" fill-opacity=".28"/>'],
    StateMachine: ["dom", '<circle cx="6" cy="7" r="3" fill="currentColor" fill-opacity=".28"/><circle cx="18" cy="7" r="3"/><circle cx="12" cy="18" r="3"/><path d="M9 6h6M13.5 4.5L15 6l-1.5 1.5M17 10l-3 5.2M10.2 15.4L7.4 10"/>'],
    StaticQueue: ["dom", '<path d="M3 8h18M3 16h18M8 10.5v3M12 10.5v3M16 10.5v3"/>'],
    StaticList: ["dom", '<circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/><path d="M7.2 12h2.6M14.2 12h2.6"/>'],
    RingBuffer: ["dom", '<path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/>'],
    LatestValue: ["dom", '<path d="M4 17a8 8 0 1 1 16 0M12 17l4-6M2.5 20.5h19"/><circle cx="12" cy="17" r="1.4" fill="currentColor" stroke="none"/>'],
    MpscQueue: ["dom", '<path d="M2 6h4l3 6M2 12h7M2 18h4l3-6M11 8h6v8h-6zM19 12h3M20.5 10.5l1.5 1.5-1.5 1.5"/>'],
    ByteRing: ["dom", '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5H16a4 4 0 0 0-4-4z" fill="currentColor" fill-opacity=".28"/><path d="M12 3.5V8M20.5 12H16M12 16v4.5M3.5 12H8"/>'],
    SpscQueue: ["dom", '<path d="M2 12h4M4.5 10l2 2-2 2M9 8h6v8H9zM17 12h4M19.5 10l2 2-2 2"/>'],
    SlotMap: ["dom", '<path d="M3 10h18v8H3zM9 10v8M15 10v8M12 3v4M10 5l2 2 2-2"/>'],
    Bitmap: ["dom", '<path d="M4 4h4v4H4zM16 10h4v4h-4zM10 16h4v4h-4z" fill="currentColor" stroke="none"/><path d="M10 4h4v4h-4zM16 4h4v4h-4zM4 10h4v4H4zM10 10h4v4h-4zM4 16h4v4H4zM16 16h4v4h-4z"/>'],
    ByteReader: ["dom", '<path d="M3 9h18v7H3zM7.5 9v7M12 9v7M16.5 9v7M9.8 3.5v3M8.3 5.2l1.5 1.5 1.5-1.5M5 20h6M9 18.3l2 1.7-2 1.7"/>'],
    // Object and memory pools
    SecureZero: ["ok", '<path d="M12 2.5l8 3v6c0 5-3.4 8.4-8 10-4.6-1.6-8-5-8-10v-6z"/><ellipse cx="12" cy="11.5" rx="2.6" ry="3.8"/>'],
    Owned: ["ok", '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14 9l2 2"/>'],
    ObjectPool: ["ok", '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM4 7.5l8 4.5 8-4.5M12 12v9"/>'],
    ResourcePool: ["ok", '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>'],
    Shared: ["ok", '<rect x="8" y="9" width="8" height="6" rx="1.5"/><circle cx="4" cy="5" r="1.8"/><circle cx="20" cy="5" r="1.8"/><circle cx="12" cy="20.5" r="1.8"/><path d="M5.4 6.4L8.6 9M18.6 6.4L15.4 9M12 15v3.7"/>'],
    SharedPool: ["ok", '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.9l7.6-3.8M8.2 13.1l7.6 3.8"/>'],
    MessagePool: ["ok", '<path d="M4 5h16v10H4zM4 5l8 6 8-6M6 19h12"/>'],
    // Threads and synchronisation
    Thread: ["busy", '<path d="M5 3c8 3-4 6 4 9s-4 6 4 9M11 3c8 3-4 6 4 9s-4 6 4 9"/>'],
    ThisThread: ["busy", '<path d="M8 3c8 3-4 6 4 9s-4 6 4 9"/><circle cx="12" cy="12" r="2.4" fill="currentColor" stroke="none"/>'],
    Mutex: ["busy", '<path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 14.5v2.5"/>'],
    ConditionVariable: ["busy", '<path d="M6 12h9v8H6zM8 12V9.5a2.5 2.5 0 0 1 5 0V12"/><path d="M17.5 5.5a4 4 0 0 1 0 5M20 3.5a7 7 0 0 1 0 9"/>'],
    Process: ["busy", '<rect x="8" y="2.5" width="8" height="6" rx="1.5"/><rect x="2.5" y="15.5" width="7" height="6" rx="1.5"/><rect x="14.5" y="15.5" width="7" height="6" rx="1.5"/><path d="M12 8.5V12M6 15.5V12h12v3.5"/>'],
    Semaphore: ["busy", '<rect x="8" y="2" width="8" height="20" rx="3"/><circle cx="12" cy="7" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="17" r="1.5"/>'],
    StopSignal: ["busy", '<path d="M8.3 3h7.4L21 8.3v7.4L15.7 21H8.3L3 15.7V8.3z"/><rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor"/>'],
    // Data between threads
    MessageQueue: ["wire", '<path d="M2 7h13v10H2zM2 7l6.5 5L15 7M17.5 12H22M20 10l2 2-2 2"/>'],
    // Between processes
    IpcQueue: ["wire", '<path d="M2 8h6v8H2zM16 8h6v8h-6zM10 12h4.5M12.5 10l2 2-2 2"/>'],
    IpcPool: ["wire", '<path d="M2 3h6v5H2zM16 3h6v5h-6zM6 14h12v6H6zM10 14v6M14 14v6M5 8v9h1M19 8v9h-1"/>'],
    SharedMemory: ["wire", '<path d="M2 4h7v6H2zM15 4h7v6h-7zM8 15h8v5H8zM5.5 10v7.5H8M18.5 10v7.5H16"/>'],
    LocalStream: ["wire", '<path d="M3 4h18v12H3zM8 20h8M12 16v4M8 8.5h8M14 7l2 1.5M16 11.5H8M10 13l-2-1.5"/>'],
    // Network
    Ipv4Address: ["info", '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.5 3 3.5 15 0 18M12 3c-3.5 3-3.5 15 0 18"/>'],
    UdpSocket: ["info", '<path d="M21 3L3 10.5l7 2.5 2.5 7L21 3zM10 13L21 3"/>'],
    PingMonitor: ["ok", '<rect x="3" y="4" width="18" height="12" rx="1.6"/><path d="M6 10.5h3l1.5-3 2.5 5.5 1.5-2.5H18M9 20h6M12 16v4"/>'],
    Ping: ["info", '<circle cx="5" cy="12" r="2"/><path d="M9 8.5a5 5 0 0 1 0 7M12 6a8.5 8.5 0 0 1 0 12"/><rect x="16.5" y="8" width="5" height="8" rx="1.2"/>'],
    SocketWaiter: ["info", '<circle cx="4" cy="5" r="2"/><circle cx="4" cy="12" r="2"/><circle cx="4" cy="19" r="2"/><path d="M6 5h4l4 5M6 12h8M6 19h4l4-5"/><circle cx="18" cy="12" r="3.5"/>'],
    TcpStream: ["info", '<circle cx="4" cy="12" r="2"/><circle cx="20" cy="12" r="2"/><path d="M7.5 10h9M14.5 8l2 2M16.5 14h-9M9.5 16l-2-2"/>'],
    SerialPort: ["info", '<path d="M4 6h16l-2.5 9h-11zM12 15v6"/><path d="M8 9.2h.01M12 9.2h.01M16 9.2h.01M10 12h.01M14 12h.01" stroke-width="2.4"/>'],
    ModbusRtuMaster: ["info", '<rect x="8" y="3" width="8" height="5" rx="1"/><path d="M12 8v5M3 13h18M5 13v3M12 13v3M19 13v3"/><rect x="3" y="16" width="4" height="5" rx="1"/><rect x="10" y="16" width="4" height="5" rx="1"/><rect x="17" y="16" width="4" height="5" rx="1"/>'],
    ModbusRtuSlave: ["info", '<path d="M3 7h18M12 7v4"/><rect x="6" y="11" width="12" height="10" rx="2"/><path d="M9 15h6M9 18h3"/>'],
    ModbusTcp: ["info", '<rect x="3" y="4" width="7" height="7" rx="1.5"/><rect x="14" y="13" width="7" height="7" rx="1.5"/><path d="M10 7.5h4.5a3 3 0 0 1 3 3V13M14 16.5H9.5a3 3 0 0 1-3-3V11"/>'],
    // Guide and example applications
    RecordManagerGuide: ["file", '<path d="M4 4h6c1.2 0 2 .8 2 2v14c0-1.2-.8-2-2-2H4zM20 4h-6c-1.2 0-2 .8-2 2v14c0-1.2.8-2 2-2h6z"/>'],
    StandardAlgorithms: ["file", '<path d="M4 20v-5M8 20v-8M12 20V9M16 20V6M20 20V3"/><path d="M4 11 15 2M11 2h4v4"/>'],
    Platforms: ["dom", '<path d="M4 5h16v14H4zM4 10h16M10 5v14"/><path d="M12.5 14.5l1.7 1.7 3-3.4" stroke-opacity=".6"/>'],
    Troubleshooting: ["dom", '<path d="M14.5 5.5a4 4 0 0 0-5 5L4 16l4 4 5.5-5.5a4 4 0 0 0 5-5L16 12l-4-4z"/>'],
    CapacityCalculator: ["dom", '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h1M12 12h1M16 12h0M8 16h1M12 16h1M16 16h0"/>'],
    ALogsLife: ["dom", '<path d="M3 18c4 0 3-11 7-11s3 7 6 7 2-4 5-4"/><circle cx="3.5" cy="18" r="1"/><path d="M18 7l3 3-3 3"/>'],
    Glossary: ["dom", '<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12"/><path d="M9.5 12.5 12 7l2.5 5.5M10.4 10.7h3.2"/>'],
    ReleaseNotes: ["dom", '<path d="M4 12V4h8l8 8-8 8z"/><circle cx="8.5" cy="8.5" r="1.3"/>'],
    Architecture: ["dom", '<path d="M4 4h16v4H4zM4 10h16v4H4zM4 16h16v4H4z"/><path d="M7 6h3M7 12h6M7 18h9" stroke-opacity=".6"/>'],
    GettingStarted: ["dom", '<path d="M5 21V4M5 4h12l-3 4 3 4H5"/>'],
    MessagingGuide: ["dom", '<path d="M12 21v-7M12 14L5 7M12 14l7-7M5 12V7h5M14 7h5v5"/>'],
    AppThermostat: ["wire", '<path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM12 9v8M17 6h3M17 10h3"/>'],
    AppRecorder: ["wire", '<path d="M3 5h7v14H3zM14 5h7v14h-7zM10 12h4"/><circle cx="17.5" cy="12" r="1.5"/>'],
    ActiveObjectGuide: ["dom", '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 9h8M8 12h5"/><circle cx="16" cy="15" r="1.6"/>'],
    CommunicationGuide: ["dom", '<rect x="2" y="7" width="7" height="10" rx="1.5"/><rect x="15" y="7" width="7" height="10" rx="1.5"/><path d="M9 10.5h6M15 13.5H9"/>'],
    DataStructureGuide: ["dom", '<path d="M12 3v5M12 8L5 13M12 8l7 5"/><rect x="2" y="13" width="6" height="6" rx="1"/><rect x="16" y="13" width="6" height="6" rx="1"/>'],
    RealTimeGuide: ["dom", '<circle cx="12" cy="13" r="8"/><path d="M12 8v5l3 2M10 2h4"/>'],
    LogAndSettingsGuide: ["dom", '<path d="M4 5h16M4 9h10M4 13h7"/><circle cx="17" cy="16" r="3"/><path d="M17 11.5v1.5M17 19v1.5M12.5 16H14M20 16h1.5"/>'],
    RobustnessGuide: ["dom", '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5L15.5 10"/>'],
    SysModeGuide: ["dom", '<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M7.3 11L16.6 7M7.3 13l9.3 4"/>'],
    ModbusGuide: ["dom", '<path d="M3 8h18M7 8v8M12 8v8M17 8v8"/><path d="M5 16h4v4H5zM10 16h4v4h-4zM15 16h4v4h-4z"/>'],
    AppCommandServer: ["wire", '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M12.5 15H17"/>'],
    AppRemoteStation: ["wire", '<path d="M12 21V9M8 21h8"/><circle cx="12" cy="7" r="1.6"/><path d="M8.5 10.5a5 5 0 0 1 0-7M15.5 3.5a5 5 0 0 1 0 7M5.5 13a9 9 0 0 1 0-12M18.5 1a9 9 0 0 1 0 12"/>'],
    AppMotorLoop: ["wire", '<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l2.8 2.8M16.2 16.2L19 19M19 5l-2.8 2.8M7.8 16.2L5 19"/>'],
    AppTurntable: ["wire", '<ellipse cx="12" cy="13" rx="9" ry="4"/><path d="M12 13V4M9.5 6.5L12 4l2.5 2.5M3 13v3c0 2.2 4 4 9 4s9-1.8 9-4v-3"/>'],
    AppVibration: ["wire", '<path d="M2 12h3l2-6 3 12 3-15 3 15 2-6h4"/>'],
    AppService: ["wire", '<path d="M12 3v8"/><path d="M7 6.5a7.5 7.5 0 1 0 10 0"/>'],
    // Files
    File: ["file", '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>'],
    FileSystem: ["file", '<path d="M4 3h7v4H4zM13 10h7v4h-7zM13 17h7v4h-7zM7.5 7v12H13M7.5 12H13"/>'],
    DirectoryReader: ["file", '<path d="M3 6h6l2 2h10v11H3zM7 12.5h10M7 15.5h6"/>']
  };

  function iconOf(href) {
    var name = (href || "").split("/").pop().split("#")[0].replace(/\.html$/, "");
    return Object.prototype.hasOwnProperty.call(ICONS, name) ? ICONS[name] : null;
  }

  function addIcons() {
    var cards = document.querySelectorAll("a.card.doc[href]");
    for (var i = 0; i < cards.length; i += 1) {
      var card = cards[i], icon = iconOf(card.getAttribute("href"));
      if (!icon || card.querySelector(".ico")) { continue; }
      var holder = document.createElement("span");
      holder.className = "ico";
      holder.setAttribute("aria-hidden", "true");
      holder.style.color = "var(--" + icon[0] + ")";
      // Size and stroke are attributes here, not only rules of RtDoc.css: with an older RtDoc.css from
      // the browser's cache the drawing would otherwise fill the card, in solid black.
      holder.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" ' +
        'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" focusable="false">' + icon[1] + "</svg>";
      card.insertBefore(holder, card.firstChild);
      card.classList.add("has-ico");
    }
  }

  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", addIcons); }
  else { addIcons(); }
})();
