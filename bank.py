"""Each row is a question, a concise marking guide and concept groups with synonyms."""

import re, random

DATA = {
    "Databases": """What is a primary key?|It uniquely identifies each row in a table and cannot be null.|unique;row/record;null
How does a foreign key protect data?|It references a key in another or the same table and enforces referential integrity.|reference/link;table;integrity/exist
What is the difference between an inner join and a left join?|An inner join returns matching rows. A left join keeps all left rows with nulls for missing matches.|match;all/keep;null
Why do we normalize tables?|Splitting related data into tables reduces redundancy and prevents update anomalies.|redundan/duplicat;anomal/inconsisten;table/relation
When can adding an index hurt performance?|Indexes speed up reads but consume storage and add maintenance work to writes.|read/search;storage/space;write/insert/update
What do the ACID properties guarantee?|Atomicity, consistency, isolation and durability protect transactions against partial updates, interference and loss.|atomic;consisten;isolat;durab
How can two transactions deadlock?|Each holds a lock the other needs, creating a circular wait. Abort and retry one transaction.|lock;wait/cycle;abort/retry/rollback
How would you prevent a lost update?|Use a transaction with a row lock or check a version before writing and retry on conflict.|lock/version;transaction/conflict;retry/check""",
    "Python": """How does a list differ from a tuple?|Both are ordered. Lists are mutable while tuples are immutable.|order;mutable/change;immutable/fixed
What is a Python dictionary?|It maps unique hashable keys to values for efficient lookup.|key;value;hash/lookup
How does exception handling work?|A try block runs code, except handles errors and finally runs cleanup.|try;except;finally
How does a generator save memory?|Yield produces one item at a time, suspending execution without storing the whole sequence.|yield;one/lazy;memory/stor
What is a decorator?|A callable wraps another function to extend its behaviour without changing its source.|wrap;function/callable;extend/modify/behavio
Why are mutable default arguments risky?|A default is evaluated once at definition and shared across calls. Use None and create a fresh object.|once/definition;share/reuse;none/fresh
Compare shallow and deep copying.|A shallow copy shares nested references. A deep copy recursively duplicates nested objects.|nested;share/reference;recurs/duplicat
When would you use multiprocessing instead of threads in CPython?|For CPU-bound Python work, separate processes can bypass the global interpreter lock and run in parallel.|cpu;gil/global interpreter;parallel/process""",
    "Data structures": """How does a stack work?|Last in first out. Push adds and pop removes the top element.|lifo/last;push;pop
How does a queue work?|First in first out. Enqueue at the back and dequeue at the front.|fifo/first;back/rear/enqueue;front/dequeue
When is binary search possible?|On sorted data, comparing the middle element discards half the range each step.|sort;mid;half
Why use a linked list?|Nodes hold references to successors. Insertion at a known node is constant time but indexed access is linear.|node;pointer/reference;linear/travers
How do hash tables handle collisions?|Different keys can map to one bucket. Store a chain there or probe other slots.|key;bucket/index;chain/prob
Compare breadth-first and depth-first search.|BFS visits levels using a queue. DFS explores a branch using a stack or recursion.|level;queue;stack/recurs
Why balance a search tree?|Bounding height to logarithmic growth avoids linear worst-case searches in a skewed tree.|height;log;linear/skew
How would you implement an LRU cache?|A hash map indexes a doubly linked list. Move accessed nodes to the front and evict the tail.|hash/map;list;tail/evict""",
    "Operating systems": """What is a process?|A running program with its own address space and resources.|run/execut;program;memory/address
How does a thread differ from a process?|Threads share process memory but each has its own stack and execution state.|share;memory/address;stack
What is context switching?|The scheduler saves one task's CPU state and restores another to resume execution.|save;state/register;restor/resum
Why use virtual memory?|Page tables map virtual addresses to physical memory, providing isolation and flexible allocation.|page;physical;isolat/protect
What is a race condition?|Concurrent accesses to shared data produce results that depend on timing or execution order.|concurrent/thread;share;timing/order
How does a mutex protect a critical section?|Only one thread can hold the lock until it releases it, serializing shared access.|one/single;lock;release/unlock
Name the necessary conditions for deadlock.|Mutual exclusion, hold and wait, no preemption and circular wait.|mutual;hold;preempt;circular
What causes thrashing?|Too few frames for active working sets lead to constant page faults and excessive swapping.|frame/memory;fault;swap/disk""",
    "Networking": """What does DNS do?|It resolves domain names to IP addresses.|domain/name;ip;address
What does a router do?|It forwards packets between networks using destination addresses and routing tables.|packet;network;address/table
How do TCP and UDP differ?|TCP provides reliable ordered delivery. UDP sends datagrams without guaranteeing delivery.|reliab;order;datagram/guarantee/connectionless
How does HTTPS protect a connection?|TLS encrypts traffic and authenticates the server using a certificate.|tls;encrypt;certificate/authentic
What is a subnet mask?|It separates network and host bits of an IP address.|network;host;bit/address
Describe the TCP three-way handshake.|The client sends SYN, the server responds SYN ACK and the client acknowledges with ACK.|syn;ack;client/server
Why use a load balancer?|It distributes requests across servers to improve availability and throughput.|request/traffic;server;availab/throughput/scale
How does a CDN reduce latency?|Edge servers cache content closer to users, reducing network distance and origin load.|edge/near;cache;distance/origin""",
    "Machine learning": """What is supervised learning?|A model learns from labelled examples to predict outputs for new inputs.|label;predict;example/data
How is regression different from classification?|Regression predicts a continuous number while classification predicts a discrete class.|continuous/number;discrete/category/class
Why split training and test data?|Fit on training data and measure generalization on unseen examples.|train/fit;unseen/new;generaliz/evaluat
What is overfitting?|The model memorizes training noise and performs poorly on unseen data.|train;noise/memoriz;unseen/test
How do precision and recall differ?|Precision is the fraction of predicted positives that are correct. Recall is the fraction of actual positives found.|predict;actual/real;positive
How does gradient descent work?|Update parameters opposite to the loss gradient using a learning rate.|loss;gradient;rate/step
How does regularization improve generalization?|A penalty discourages overly complex models and reduces overfitting.|penalty/penal;complex/weight;overfit
How can data leakage arise in preprocessing?|Fitting a transform before splitting lets test statistics influence training. Fit only on each training fold.|split;test;train""",
    "HR interview": """Tell me about yourself and the role you want.|Connect your background to a specific project and explain why this role fits.|experience/study/degree;project/work;role/interest
What is your strongest skill?|Give a specific example, your action and its effect.|example/when;built/used/led;result/improv
Tell me about a time you disagreed with a teammate.|Describe the situation, how you listened and the resolution.|team;listen/discuss;result/agree
How do you prioritize competing deadlines?|Explain impact, urgency and how you communicate tradeoffs.|impact;urgent/deadline;communicat/team
Describe a mistake and what you learned.|Take responsibility, explain the fix and show what changed.|mistake/error;fix/correct;learn/change
How did you adapt to critical feedback?|Describe feedback, your action and a measurable improvement.|feedback;change/action;improv/result
Tell me about a project you led.|State the goal, how you coordinated the team and the outcome.|goal/target;team;result/outcome
How would you handle an ambiguous request?|Clarify the goal, propose a small test and confirm expectations with stakeholders.|clarif/ask;test/prototype;confirm/feedback""",
}


def entry(q, guide, keys=""):
    return dict(q=q, guide=guide, keys=keys.split(";") if keys else [], level=1)


BANK = {
    name: [
        dict(entry(*line.split("|")), level=1 + i // 3)
        for i, line in enumerate(raw.splitlines())
    ]
    for name, raw in DATA.items()
}


def choose(pool, level):
    item = random.choice(
        [
            x
            for x in pool
            if abs(x["level"] - level) == min(abs(y["level"] - level) for y in pool)
        ]
    )
    pool.remove(item)
    return item


def assess(item, answer):
    groups = (
        item["keys"]
        or list(dict.fromkeys(re.findall(r"\b\w{5,}\b", item["guide"].lower())))[:8]
    )
    if not groups:
        groups = item["guide"].lower().split()
    missed = [
        g.split("/")[0]
        for g in groups
        if not any(
            re.search(r"(?<!\w)" + re.escape(k), answer.lower()) for k in g.split("/")
        )
    ]
    score = round(100 * (1 - len(missed) / max(1, len(groups))))
    return score, missed
