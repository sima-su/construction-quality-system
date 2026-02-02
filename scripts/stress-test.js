const autocannon = require('autocannon');

const url = process.env.TARGET_URL || 'http://localhost:3000';

const run = () => {
    const instance = autocannon({
        url,
        connections: 500, // 并发连接数
        duration: 10,     // 持续时间 (秒)
        pipelining: 1,    // 管道请求
    }, (err, result) => {
        if (err) {
            console.error('Stress test failed:', err);
            process.exit(1);
        }
        console.log('Stress Test Result:');
        console.log('-------------------');
        console.log(`URL: ${url}`);
        console.log(`Requests/sec: ${result.requests.average}`);
        console.log(`Latency (ms): Average ${result.latency.average}, Max ${result.latency.max}`);
        console.log(`Errors: ${result.errors}`);
        console.log(`Total Requests: ${result.requests.total}`);
    });

    autocannon.track(instance, { renderProgressBar: true });
};

console.log(`Starting stress test against ${url} with 500 connections...`);
run();
